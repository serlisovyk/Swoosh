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
import { askAs } from '@tests/support/utils/account.utils'
import { createTestApp } from '@tests/support/utils/app.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { addToCart, findSizeId } from '@tests/support/utils/cart.utils'
import {
  resetDatabase,
  startWhileLocked,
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
  FakeRefund,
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

const COMPLETED = 'checkout.session.completed'

const EXPIRED = 'checkout.session.expired'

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

  describe('a notification', () => {
    test('marks the order paid and writes to the buyer', async () => {
      const placed = await order()
      const session = await openSession(placed)
      await forgetLetters()

      expect(await notify(app, COMPLETED, toPaidSession(session))).toBe(200)

      expect(await findState(placed)).toEqual(stateOf('PROCESSING', 'PAID'))
      expect(await findPayments()).toEqual([{ status: 'PAID' }])
      expect(await findSubjects()).toEqual([
        { subject: `Order #${placed.number}: payment received` },
      ])
    })

    test('changes nothing when it comes again', async () => {
      const placed = await order()
      const session = await openSession(placed)
      await forgetLetters()

      await notify(app, COMPLETED, toPaidSession(session))

      expect(await notify(app, COMPLETED, toPaidSession(session))).toBe(200)
      expect(await findSubjects()).toHaveLength(1)
      expect(await findPayments()).toEqual([{ status: 'PAID' }])
    })

    test('writes one letter for the same notification twice at once', async () => {
      const placed = await order()
      const session = await openSession(placed)
      await forgetLetters()

      await startWhileLocked(
        database,
        LOCK_ORDERS,
        () => notify(app, COMPLETED, toPaidSession(session)),
        () => notify(app, COMPLETED, toPaidSession(session)),
      )

      expect(await findSubjects()).toHaveLength(1)
      expect(stripe.created).toHaveLength(0)
    })

    test('closes the attempt of an expired session', async () => {
      const session = await openSession(await order())

      expect(await notify(app, EXPIRED, session)).toBe(200)
      expect(await findPayments()).toEqual([{ status: 'EXPIRED' }])
    })

    test('takes a payment that comes after the expiry', async () => {
      const placed = await order()
      const session = await openSession(placed)

      await notify(app, EXPIRED, session)
      await notify(app, COMPLETED, toPaidSession(session))

      expect(await findPayments()).toEqual([{ status: 'PAID' }])
      expect(await findState(placed)).toMatchObject(
        stateOf('PROCESSING', 'PAID'),
      )
    })

    test('keeps a paid attempt when the expiry comes late', async () => {
      const session = await openSession(await order())

      await notify(app, COMPLETED, toPaidSession(session))
      await notify(app, EXPIRED, session)

      expect(await findPayments()).toEqual([{ status: 'PAID' }])
    })

    test.each([
      ['a session that has no money yet', COMPLETED, {}],
      ['a session of someone else', COMPLETED, { id: 'cs_test_other' }],
      ['an event of another kind', 'payment_intent.created', {}],
    ])('ignores %s', async (_name, type, changes) => {
      const placed = await order()
      const session = await openSession(placed)
      const sent =
        'id' in changes ? { ...toPaidSession(session), ...changes } : session

      expect(await notify(app, type, sent)).toBe(200)
      expect(await findState(placed)).toMatchObject(
        stateOf('PROCESSING', 'UNPAID'),
      )
    })

    test.each([
      ['no signature', { signature: '' }],
      ['a signature of another secret', { secret: 'whsec_other' }],
      ['an old signature', { timestamp: 1_700_000_000 }],
      ['a made up signature', { signature: 't=1,v1=abc' }],
    ])('refuses %s', async (_name, changes) => {
      const placed = await order()
      const session = await openSession(placed)

      expect(
        await notify(app, COMPLETED, toPaidSession(session), changes),
      ).toBe(400)
      expect(await findState(placed)).toMatchObject(
        stateOf('PROCESSING', 'UNPAID'),
      )
    })

    test('answers 500 while the database fails, so Stripe sends it again', async () => {
      const session = await openSession(await order())
      jest
        .spyOn(database.db, 'transaction')
        .mockRejectedValueOnce(new Error('the database is down'))

      expect(await notify(app, COMPLETED, toPaidSession(session))).toBe(500)
      expect(await notify(app, COMPLETED, toPaidSession(session))).toBe(200)
      expect(await findPayments()).toEqual([{ status: 'PAID' }])
    })

    test.each([
      ['sum', { amount_total: FULL_PRICE - 1 }],
      ['currency', { currency: 'eur' }],
    ])('returns a payment of another %s', async (_name, changes) => {
      const placed = await order()
      const session = await openSession(placed)

      await notify(app, COMPLETED, { ...toPaidSession(session), ...changes })
      await refunded()

      expect(await findState(placed)).toMatchObject(
        stateOf('PROCESSING', 'UNPAID'),
      )
      expect(await findPayments()).toEqual([{ status: 'REJECTED' }])
      expect(stripe.created).toHaveLength(1)
    })

    test('returns a second payment and leaves the order as it is', async () => {
      const placed = await order()
      const first = await openSession(placed)
      await notify(app, EXPIRED, first)
      const second = await openSession(placed)
      await notify(app, COMPLETED, toPaidSession(second))
      await forgetLetters()

      await notify(app, COMPLETED, toPaidSession(first))
      await refunded()

      expect(await findState(placed)).toMatchObject(
        stateOf('PROCESSING', 'PAID'),
      )
      expect(await findPayments()).toEqual([
        { status: 'REJECTED' },
        { status: 'PAID' },
      ])
      expect(stripe.created).toMatchObject([
        { payment_intent: first.payment_intent },
      ])
      expect(await findSubjects()).toEqual([])
    })

    test('logs the return of rejected money that fails', async () => {
      const placed = await order()
      const session = await openSession(placed)
      const log = jest.spyOn(Logger.prototype, 'error')
      stripe.nextRefundStatus = 'failed'

      await notify(app, COMPLETED, {
        ...toPaidSession(session),
        currency: 'eur',
      })
      await refunded()

      expect(log).toHaveBeenCalledWith(
        'The return of rejected money failed: use the dashboard of Stripe',
        { orderId: placed.id },
      )
    })

    test('shows a refund that was made before the payment was known', async () => {
      const placed = await order()
      const session = await openSession(placed)
      madeByStripe(session, FULL_PRICE, 'succeeded')

      await notify(app, COMPLETED, toPaidSession(session))

      expect(await findState(placed)).toEqual(stateOf('PROCESSING', 'REFUNDED'))
    })

    test('returns the money of a cancelled order by itself', async () => {
      const placed = await order()
      const session = await openSession(placed)
      await cancel(placed.id)
      await forgetLetters()

      await notify(app, COMPLETED, toPaidSession(session))
      await refunded()

      expect(await findState(placed)).toEqual(stateOf('CANCELLED', 'REFUNDED'))
      expect(stripe.created).toMatchObject([{ amount: FULL_PRICE }])
      expect(await findStock()).toEqual([{ stock: STOCK }])
      expect(await findSubjects()).toEqual([
        { subject: `Order #${placed.number}: money returned` },
      ])
    })

    test('never leaves a cancelled order with the money kept', async () => {
      const placed = await order()
      const session = await openSession(placed)

      await startWhileLocked(
        database,
        LOCK_ORDERS,
        () => cancel(placed.id),
        () => notify(app, COMPLETED, toPaidSession(session)),
      )
      await refunded()

      const state = await findState(placed)

      expect([
        stateOf('PROCESSING', 'PAID'),
        stateOf('CANCELLED', 'REFUNDED'),
      ]).toContainEqual(state)
    })
  })

  function madeByStripe(
    { payment_intent }: FakeSession,
    amount: number,
    status: string,
  ): FakeRefund {
    const made = { amount, status, payment_intent }
    const before = stripe.refunds.get(payment_intent) ?? []

    stripe.refunds.set(payment_intent, [...before, made])

    return made
  }
})
