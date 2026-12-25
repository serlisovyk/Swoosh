import { randomUUID } from 'node:crypto'
import { Logger, type INestApplication } from '@nestjs/common'
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { DatabaseService } from '@/common/database'
import { JobsService } from '@/common/jobs'
import { StripeRequestError, StripeService } from '@/modules/sales/payments'
import { askAs } from '@tests/support/utils/account.utils'
import { createTestApp } from '@tests/support/utils/app.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { addToCart, findSizeId } from '@tests/support/utils/cart.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'
import { createJobsApp, waitForAllJobs } from '@tests/support/utils/jobs.utils'
import { FULL_PRICE, PICKUP_ORDER } from '@tests/support/utils/orders.constants'
import {
  createOrderProducts,
  findToken,
  selectRows,
  sendOrder,
} from '@tests/support/utils/orders.utils'
import {
  PAY_ORDER,
  PAYMENT_STATUS_OF,
} from '@tests/support/utils/payments.constants'
import type {
  FakeSession,
  FakeStripe,
} from '@tests/support/utils/payments.types'
import { fakeStripe, toPaidSession } from '@tests/support/utils/payments.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const STOCK = 5

function stateOf(status: string, paymentStatus: string): object {
  return { data: { orderByToken: { status, paymentStatus } } }
}

function statuses(...names: string[]): object[] {
  return names.map((status) => ({ status, status_changed_by: null }))
}

const ONLINE_ORDER = {
  ...PICKUP_ORDER,
  paymentMethod: 'ONLINE',
  expectedTotal: FULL_PRICE,
}

interface Placed {
  id: string
  number: number
  token: string
  requestId: string
}

describe('online payment', () => {
  let app: INestApplication
  let database: DatabaseService
  let stripe: FakeStripe
  let size: string

  beforeAll(async () => {
    const emptyApp = await createJobsApp()

    await resetDatabase(emptyApp.get(DatabaseService))

    await emptyApp.close()

    app = await createTestApp()
    database = app.get(DatabaseService)

    await createOrderProducts(app)

    size = await findSizeId(app, 'Green', 40)
  })

  beforeEach(async () => {
    acceptCaptcha()
    acceptEveryCall()
    stripe = fakeStripe(app)

    await query('delete from orders')
    await query('delete from carts')
    await query('delete from pgboss.job')
    await query("delete from users where email <> 'admin@example.com'")
    await query(`update product_sizes set stock = ${STOCK}`)
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  afterAll(async () => {
    await app.close()
  })

  async function query(text: string): Promise<void> {
    await database.db.$client.query(text)
  }

  async function order(input: object = {}, cookie = ''): Promise<Placed> {
    const cart = await addToCart(app, size, 1, cookie)
    const requestId = randomUUID()

    await sendOrder(
      app,
      { ...ONLINE_ORDER, ...input, requestId },
      cookie || cart.cookie,
    )

    const { rows } = await database.db.$client.query<{
      id: string
      number: number
    }>('select id, number from orders where request_id = $1', [requestId])

    const [row] = rows

    if (!row) throw new Error('No order was made')

    return { ...row, requestId, token: await findToken(app, row.id) }
  }

  function pay(input: object, cookie = ''): Promise<unknown> {
    return askAs(app, cookie, PAY_ORDER, { input })
  }

  async function openSession(placed: Placed): Promise<FakeSession> {
    await pay({ token: placed.token })

    const session = stripe.sessions.at(-1)

    if (!session) throw new Error('No session was made')

    return session
  }

  function age(interval: string): Promise<void> {
    return query(
      `update orders set created_at = now() - interval '${interval}'`,
    )
  }

  function findState({ token }: Placed): Promise<unknown> {
    return askAs(app, '', PAYMENT_STATUS_OF, { input: { token } })
  }

  function findPayments(): Promise<unknown[]> {
    return selectRows(app, 'select status from payments order by created_at')
  }

  function findSubjects(): Promise<unknown[]> {
    return selectRows(
      app,
      `select data->>'subject' as subject from pgboss.job
      where name = 'send-email' order by subject`,
    )
  }

  async function forgetLetters(): Promise<void> {
    await query("delete from pgboss.job where name = 'send-email'")
  }

  async function checkPayments(): Promise<void> {
    await app.get(JobsService).add('check-payments', {})

    await waitForAllJobs(database, 'check-payments')
  }

  function makePaymentsOld(): Promise<void> {
    return query("update payments set created_at = now() - interval '10 min'")
  }

  function forgetSessions(): void {
    jest
      .spyOn(app.get(StripeService), 'retrieveSession')
      .mockRejectedValue(new StripeRequestError('unknown', 'resource_missing'))
  }

  function endPages(): Promise<void> {
    return query("update payments set expires_at = now() - interval '1 min'")
  }

  function findStatuses(): Promise<unknown[]> {
    return selectRows(
      app,
      'select status, status_changed_by from orders order by number',
    )
  }

  describe('the check of payments', () => {
    test('runs every 5 minutes', async () => {
      expect(
        await selectRows(
          app,
          "select cron from pgboss.schedule where name = 'check-payments'",
        ),
      ).toEqual([{ cron: '*/5 * * * *' }])
    })

    test('marks an order paid when no notification came', async () => {
      const placed = await order()
      const session = await openSession(placed)
      Object.assign(session, toPaidSession(session))
      await makePaymentsOld()
      await forgetLetters()

      await checkPayments()

      expect(await findState(placed)).toEqual(stateOf('PROCESSING', 'PAID'))
      expect(await findPayments()).toEqual([{ status: 'PAID' }])
      expect(await findSubjects()).toEqual([
        { subject: `Order #${placed.number}: payment received` },
      ])
    })

    test('does not ask about a page opened just now', async () => {
      await openSession(await order())
      const retrieve = jest.spyOn(app.get(StripeService), 'retrieveSession')

      await checkPayments()

      expect(retrieve).not.toHaveBeenCalled()
    })

    test('only reads a page that is still good', async () => {
      const session = await openSession(await order())
      await makePaymentsOld()

      await checkPayments()

      expect(session.status).toBe('open')
      expect(await findPayments()).toEqual([{ status: 'OPEN' }])
    })

    test('closes an attempt that Stripe no longer holds open', async () => {
      const session = await openSession(await order())
      session.status = 'expired'
      await makePaymentsOld()

      await checkPayments()

      expect(await findPayments()).toEqual([{ status: 'EXPIRED' }])
    })

    test('expires a page whose hour is over', async () => {
      const session = await openSession(await order())
      await makePaymentsOld()
      await endPages()

      await checkPayments()

      expect(session.status).toBe('expired')
      expect(await findPayments()).toEqual([{ status: 'EXPIRED' }])
    })

    test('closes an attempt whose page Stripe no longer knows', async () => {
      const placed = await order()
      await openSession(placed)
      await makePaymentsOld()
      await endPages()
      forgetSessions()
      const warn = jest.spyOn(Logger.prototype, 'warn')

      await checkPayments()

      expect(await findPayments()).toEqual([{ status: 'EXPIRED' }])
      expect(warn).toHaveBeenCalledWith(
        'Stripe no longer knows the page of a payment',
        { orderId: placed.id },
      )
    })

    test('keeps an unknown page while its hour lasts', async () => {
      await openSession(await order())
      await makePaymentsOld()
      forgetSessions()

      await checkPayments()

      expect(await findPayments()).toEqual([{ status: 'OPEN' }])
    })

    test('closes an attempt that never got a page', async () => {
      const { token } = await order()
      jest
        .spyOn(app.get(StripeService), 'createSession')
        .mockRejectedValueOnce(
          new StripeRequestError('in use', 'idempotency_key_in_use'),
        )
      await pay({ token })
      await makePaymentsOld()
      await endPages()

      await checkPayments()

      expect(await findPayments()).toEqual([{ status: 'EXPIRED' }])
    })

    test('goes on when Stripe does not answer for one order', async () => {
      const first = await order()
      const second = await order()
      const lost = await openSession(first)
      const paid = await openSession(second)
      Object.assign(paid, toPaidSession(paid))
      await makePaymentsOld()
      jest
        .spyOn(app.get(StripeService), 'retrieveSession')
        .mockImplementation(async (id) => {
          if (id === lost.id) throw new StripeRequestError('down', undefined)

          return paid
        })

      await checkPayments()

      expect(await findState(first)).toEqual(stateOf('PROCESSING', 'UNPAID'))
      expect(await findState(second)).toEqual(stateOf('PROCESSING', 'PAID'))
    })

    test('does nothing without the keys of Stripe', async () => {
      await openSession(await order())
      await order()
      await age('2 hours')
      await makePaymentsOld()
      jest
        .spyOn(app.get(StripeService), 'isSetUp', 'get')
        .mockReturnValue(false)
      const retrieve = jest.spyOn(app.get(StripeService), 'retrieveSession')

      await checkPayments()

      expect(retrieve).not.toHaveBeenCalled()
      expect(await findPayments()).toEqual([{ status: 'OPEN' }])
      expect(await findStatuses()).toEqual(statuses('PROCESSING', 'PROCESSING'))
    })
  })
})
