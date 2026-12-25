import { randomUUID } from 'node:crypto'
import { type INestApplication } from '@nestjs/common'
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
import { OrderPaymentService } from '@/modules/sales/orders'
import { StripeRequestError, StripeService } from '@/modules/sales/payments'
import { askAs } from '@tests/support/utils/account.utils'
import { createTestApp } from '@tests/support/utils/app.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { addToCart, findSizeId } from '@tests/support/utils/cart.utils'
import {
  resetDatabase,
  startWhileLocked,
  waitForLockWaits,
} from '@tests/support/utils/database.utils'
import { createJobsApp, waitForAllJobs } from '@tests/support/utils/jobs.utils'
import {
  CHANGE_ORDER_STATUS,
  FULL_PRICE,
  PICKUP_ORDER,
} from '@tests/support/utils/orders.constants'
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
import {
  fakeStripe,
  notify,
  toPaidSession,
} from '@tests/support/utils/payments.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const STOCK = 5

function stateOf(status: string, paymentStatus: string): object {
  return { data: { orderByToken: { status, paymentStatus } } }
}

function statuses(...names: string[]): object[] {
  return names.map((status) => ({ status, status_changed_by: null }))
}

const COMPLETED = 'checkout.session.completed'

const LOCK_ORDERS = 'select from orders for update'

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
  let admin: string
  let size: string

  beforeAll(async () => {
    const emptyApp = await createJobsApp()

    await resetDatabase(emptyApp.get(DatabaseService))

    await emptyApp.close()

    app = await createTestApp()
    database = app.get(DatabaseService)

    admin = await createOrderProducts(app)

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

  async function findLetterTexts(): Promise<string[]> {
    const { rows } = await database.db.$client.query<{ text: string }>(
      "select data->>'text' as text from pgboss.job where name = 'send-email'",
    )

    return rows.map((row) => row.text.replaceAll(/\s+/g, ' '))
  }

  async function forgetLetters(): Promise<void> {
    await query("delete from pgboss.job where name = 'send-email'")
  }

  function findStock(): Promise<unknown[]> {
    return selectRows(
      app,
      `select stock from product_sizes where id = '${size}'`,
    )
  }

  function cancel(id: string): Promise<unknown> {
    const variables = { id, input: { status: 'CANCELLED' } }

    return askAs(app, admin, CHANGE_ORDER_STATUS, variables)
  }

  function refunded(): Promise<void> {
    return waitForAllJobs(database, 'refund-payment')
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

  async function abandon(placed: Placed): Promise<FakeSession> {
    const session = await openSession(placed)

    await age('3 hours')
    await makePaymentsOld()
    await endPages()
    await forgetLetters()

    return session
  }

  describe('an order that was not paid in 2 hours', () => {
    test('is cancelled, its pair goes back and the buyer is told', async () => {
      const placed = await order()
      await age('2 hours')
      await forgetLetters()

      await checkPayments()

      expect(await findStatuses()).toEqual(statuses('CANCELLED'))
      expect(await findStock()).toEqual([{ stock: STOCK }])
      expect(await findSubjects()).toEqual([
        { subject: `Order #${placed.number}: canceled` },
      ])
      expect(await findLetterTexts()).toEqual([
        expect.stringContaining(
          'We did not receive the payment within 2 hours.',
        ),
      ])
    })

    test('is cancelled after its abandoned page is expired', async () => {
      const session = await abandon(await order())

      await checkPayments()

      expect(session.status).toBe('expired')
      expect(await findStatuses()).toEqual(statuses('CANCELLED'))
    })

    test('waits while its page is good', async () => {
      const session = await openSession(await order())
      await age('2 hours')
      await makePaymentsOld()

      await checkPayments()

      expect(session.status).toBe('open')
      expect(await findStatuses()).toEqual(statuses('PROCESSING'))
      expect(await findStock()).toEqual([{ stock: STOCK - 1 }])
    })

    test('is not yet cancelled a minute before', async () => {
      await order()
      await age('119 minutes')

      await checkPayments()

      expect(await findStatuses()).toEqual(statuses('PROCESSING'))
    })

    test('is paid, not cancelled, when the money was not told about', async () => {
      const placed = await order()
      const session = await abandon(placed)
      Object.assign(session, toPaidSession(session))

      await checkPayments()

      expect(await findState(placed)).toEqual(stateOf('PROCESSING', 'PAID'))
    })

    test('stays while Stripe does not answer about it', async () => {
      await abandon(await order())
      jest
        .spyOn(app.get(StripeService), 'retrieveSession')
        .mockRejectedValue(new StripeRequestError('down', undefined))

      await checkPayments()

      expect(await findStatuses()).toEqual(statuses('PROCESSING'))
      expect(await findPayments()).toEqual([{ status: 'OPEN' }])
    })

    test('is cancelled when Stripe no longer knows its page', async () => {
      await abandon(await order())
      forgetSessions()

      await checkPayments()

      expect(await findStatuses()).toEqual(statuses('CANCELLED'))
    })

    test('gets no reason in the letter when the staff cancels it', async () => {
      const placed = await order()
      await forgetLetters()

      await cancel(placed.id)

      const [letter] = await findLetterTexts()

      expect(letter).toContain(`Your order #${placed.number} is now canceled.`)
      expect(letter).not.toContain('We did not receive the payment')
    })

    test('does not stop the others when it can not be cancelled', async () => {
      await order()
      await order()
      await age('2 hours')
      jest
        .spyOn(app.get(OrderPaymentService), 'cancel')
        .mockRejectedValueOnce(new Error('the database is down'))

      await checkPayments()

      expect(await findStatuses()).toEqual(
        expect.arrayContaining(statuses('PROCESSING', 'CANCELLED')),
      )
    })

    test('is never cancelled when it is paid on receipt', async () => {
      await order({ paymentMethod: 'CASH' })
      await age('3 days')

      await checkPayments()

      expect(await findStatuses()).toEqual(statuses('PROCESSING'))
    })

    test('keeps a page that was made while it was being cancelled', async () => {
      await order()
      await age('2 hours')

      await startWhileLocked(
        database,
        `${LOCK_ORDERS};
        insert into payments (order_id, amount, expires_at)
        select id, ${FULL_PRICE}, now() + interval '1 hour' from orders`,
        checkPayments,
      )

      expect(await findStatuses()).toEqual(statuses('PROCESSING'))
    })

    test('returns a payment that comes right after the cancellation', async () => {
      const placed = await order()
      const session = await abandon(placed)

      await startWhileLocked(database, LOCK_ORDERS, checkPayments, async () => {
        await waitForLockWaits(database.db, 1)
        await notify(app, COMPLETED, toPaidSession(session))
      })
      await refunded()

      expect(await findState(placed)).toEqual(stateOf('CANCELLED', 'REFUNDED'))
      expect(await findStock()).toEqual([{ stock: STOCK }])
      expect(stripe.created).toMatchObject([{ amount: FULL_PRICE }])
    })

    test('keeps a payment that comes right before the cancellation', async () => {
      const placed = await order()
      const session = await abandon(placed)

      await startWhileLocked(
        database,
        LOCK_ORDERS,
        async () => {
          await notify(app, COMPLETED, toPaidSession(session))
        },
        async () => {
          await waitForLockWaits(database.db, 1)
          await checkPayments()
        },
      )

      expect(await findState(placed)).toEqual(stateOf('PROCESSING', 'PAID'))
      expect(await findStock()).toEqual([{ stock: STOCK - 1 }])
      expect(stripe.created).toHaveLength(0)
    })
  })
})
