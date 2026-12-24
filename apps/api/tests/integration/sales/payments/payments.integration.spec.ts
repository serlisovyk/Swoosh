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
import { OrderPaymentService } from '@/modules/sales/orders'
import { StripeRequestError, StripeService } from '@/modules/sales/payments'
import { askAs, registerCustomer } from '@tests/support/utils/account.utils'
import { createTestApp } from '@tests/support/utils/app.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { addToCart, findSizeId, refusal } from '@tests/support/utils/cart.utils'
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
  UNKNOWN_ORDER_ID,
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
  REFUND_ORDER,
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

function statuses(...names: string[]): object[] {
  return names.map((status) => ({ status, status_changed_by: null }))
}

const COMPLETED = 'checkout.session.completed'

const EXPIRED = 'checkout.session.expired'

const LOCK_ORDERS = 'select from orders for update'

const ONLINE_ORDER = {
  ...PICKUP_ORDER,
  paymentMethod: 'ONLINE',
  expectedTotal: FULL_PRICE,
}

const CONFLICT = refusal('CONFLICT')

interface PaidOrder extends Placed {
  session: FakeSession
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

  describe('payOrder', () => {
    test('answers the page of a session for the link of the letter', async () => {
      const placed = await order()

      const reply = await pay({ token: placed.token })

      expect(reply).toEqual({
        data: { payOrder: { url: 'https://checkout.stripe.test/1' } },
      })
      expect(await findPayments()).toEqual([{ status: 'OPEN' }])
    })

    test('asks Stripe for cards, the total and the number of the order', async () => {
      const placed = await order()

      await pay({ token: placed.token })

      const [request] = stripe.requests
      const lifetime = (request?.expires_at ?? 0) - Date.now() / 1000

      expect(request).toMatchObject({
        mode: 'payment',
        allowed_payment_method_types: ['card'],
        adaptive_pricing: { enabled: false },
        locale: 'en',
        client_reference_id: placed.id,
        customer_email: PICKUP_ORDER.email,
        line_items: [
          {
            quantity: 1,
            price_data: {
              currency: 'usd',
              unit_amount: FULL_PRICE,
              product_data: { name: `Swoosh Store order #${placed.number}` },
            },
          },
        ],
        success_url: 'http://localhost:3100/payment/success',
        cancel_url: 'http://localhost:3100/payment/cancelled',
      })
      expect(lifetime).toBeGreaterThan(3500)
      expect(lifetime).toBeLessThanOrEqual(3600)
    })

    test('lets the form that made the order pay it', async () => {
      const { requestId } = await order()

      expect(await pay({ requestId })).toMatchObject({
        data: { payOrder: { url: expect.any(String) } },
      })
    })

    test('lets the owner pay by the id, and nobody else', async () => {
      const owner = await registerCustomer(app, 'o@example.com', 'secret123')
      const other = await registerCustomer(app, 'x@example.com', 'secret123')
      const { id } = await order({}, owner)

      expect(await pay({ orderId: id }, other)).toMatchObject(
        refusal('NOT_FOUND'),
      )
      expect(await pay({ orderId: id })).toMatchObject(refusal('NOT_FOUND'))
      expect(await pay({ orderId: id }, owner)).toMatchObject({
        data: { payOrder: { url: expect.any(String) } },
      })
    })

    test.each(['token', 'requestId'])(
      'knows no order for a %s',
      async (name) => {
        await order()

        expect(await pay({ [name]: randomUUID() })).toMatchObject(
          refusal('NOT_FOUND'),
        )
      },
    )

    test.each([
      ['no proof', {}],
      ['two proofs', { token: 'a-token', requestId: randomUUID() }],
    ])('refuses %s', async (_name, input) => {
      expect(await pay(input)).toMatchObject({
        errors: [{ extensions: { code: 'VALIDATION_FAILED' } }],
      })
    })

    test.each([
      ['paid on receipt', "payment_method = 'CASH', payment_status = null"],
      ['cancelled', "status = 'CANCELLED'"],
      ['paid', "payment_status = 'PAID'"],
      ['refunded', "payment_status = 'REFUNDED'"],
    ])('refuses an order that is %s', async (_name, change) => {
      const { token } = await order()
      await query(`update orders set ${change}`)

      expect(await pay({ token })).toMatchObject(CONFLICT)
      expect(stripe.sessions).toHaveLength(0)
    })

    test('answers the same page to a second call', async () => {
      const { token } = await order()

      const first = await pay({ token })
      const second = await pay({ token })

      expect(second).toEqual(first)
      expect(stripe.sessions).toHaveLength(1)
    })

    test('answers one page to two calls at once', async () => {
      const { token } = await order()

      const results = await startWhileLocked(
        database,
        LOCK_ORDERS,
        () => pay({ token }),
        () => pay({ token }),
      )

      const [first, second] = results

      expect(first).toEqual(second)
      expect(JSON.stringify(first)).toContain('https://checkout.stripe.test/1')
      expect(await findPayments()).toEqual([{ status: 'OPEN' }])
    })

    test('closes the attempt that Stripe refused and makes another', async () => {
      const { token } = await order()
      jest
        .spyOn(app.get(StripeService), 'createSession')
        .mockRejectedValueOnce(new StripeRequestError('a refusal', undefined))

      expect(await pay({ token })).toMatchObject(refusal('INTERNAL'))
      expect(await findPayments()).toEqual([{ status: 'EXPIRED' }])
      expect(await pay({ token })).toMatchObject({
        data: { payOrder: { url: expect.any(String) } },
      })
    })

    test('keeps the attempt whose key is in use', async () => {
      const { token } = await order()
      jest
        .spyOn(app.get(StripeService), 'createSession')
        .mockRejectedValueOnce(
          new StripeRequestError('in use', 'idempotency_key_in_use'),
        )

      await pay({ token })

      expect(await findPayments()).toEqual([{ status: 'OPEN' }])
    })

    test('makes a new page when the hour of the last one is over', async () => {
      const placed = await order()
      const session = await openSession(placed)
      await query("update payments set expires_at = now() - interval '1 min'")

      const reply = await pay({ token: placed.token })

      expect(reply).toMatchObject({
        data: { payOrder: { url: 'https://checkout.stripe.test/2' } },
      })
      expect(session.status).toBe('expired')
      expect(await findPayments()).toEqual([
        { status: 'EXPIRED' },
        { status: 'OPEN' },
      ])
    })

    test('takes the money of an old page instead of making a new one', async () => {
      const placed = await order()
      const session = await openSession(placed)
      Object.assign(session, toPaidSession(session))
      await query("update payments set expires_at = now() - interval '1 min'")

      expect(await pay({ token: placed.token })).toMatchObject(CONFLICT)
      expect(stripe.sessions).toHaveLength(1)
      expect(await findState(placed)).toEqual(stateOf('PROCESSING', 'PAID'))
    })

    test('keeps the new page when a slow call finds the old one over', async () => {
      const placed = await order()
      await openSession(placed)
      await query("update payments set expires_at = now() - interval '1 min'")

      const { db } = database
      const transaction = db.transaction.bind(db)
      const reached = Promise.withResolvers<void>()
      const released = Promise.withResolvers<void>()

      jest.spyOn(db, 'transaction').mockImplementationOnce(async (work) => {
        const result = await transaction(work)

        reached.resolve()
        await released.promise

        return result
      })

      const slow = pay({ token: placed.token })
      await reached.promise
      const fast = await pay({ token: placed.token })
      released.resolve()

      expect(await slow).toEqual(fast)
      expect(stripe.sessions.at(-1)?.status).toBe('open')
      expect(await findPayments()).toEqual([
        { status: 'EXPIRED' },
        { status: 'OPEN' },
      ])
    })

    test('makes no new page for an order that waited too long', async () => {
      const { token } = await order()
      await age('2 hours')

      const reply = await pay({ token })

      expect(reply).toMatchObject(CONFLICT)
      expect(stripe.sessions).toHaveLength(0)
      expect(await findPayments()).toEqual([])
    })

    test('still answers a good page of an order that waited too long', async () => {
      const { token } = await order()
      const first = await pay({ token })
      await age('2 hours')

      const second = await pay({ token })

      expect(second).toEqual(first)
    })

    test('takes 10 calls a minute from one address', async () => {
      jest.restoreAllMocks()
      const requestId = randomUUID()

      for (let call = 0; call < 10; call += 1) await pay({ requestId })

      expect(await pay({ requestId })).toMatchObject(
        refusal('TOO_MANY_REQUESTS'),
      )
    })

    test('replaces an attempt that is too old to be sent to Stripe', async () => {
      const { token } = await order()
      jest
        .spyOn(app.get(StripeService), 'createSession')
        .mockRejectedValueOnce(
          new StripeRequestError('in use', 'idempotency_key_in_use'),
        )
      await pay({ token })
      await query("update payments set expires_at = now() + interval '10 min'")

      await pay({ token })

      expect(await findPayments()).toEqual([
        { status: 'EXPIRED' },
        { status: 'OPEN' },
      ])
    })
  })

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

  async function paidOrder(): Promise<PaidOrder> {
    const placed = await order()
    const session = await openSession(placed)

    await notify(app, COMPLETED, toPaidSession(session))
    await forgetLetters()

    return { ...placed, session }
  }

  function refund(id: string, cookie = admin): Promise<unknown> {
    return askAs(app, cookie, REFUND_ORDER, { id })
  }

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

  describe('refundOrder', () => {
    test('returns the money and cancels a processed order', async () => {
      const placed = await paidOrder()

      expect(await refund(placed.id)).toEqual({
        data: {
          refundOrder: {
            status: 'CANCELLED',
            paymentStatus: 'REFUNDING',
            statusChangedBy: { email: 'admin@example.com' },
          },
        },
      })

      await refunded()

      expect(await findState(placed)).toEqual(stateOf('CANCELLED', 'REFUNDED'))
      expect(stripe.created).toMatchObject([{ amount: FULL_PRICE }])
      expect(await findStock()).toEqual([{ stock: STOCK }])
      expect(await findSubjects()).toEqual([
        { subject: `Order #${placed.number}: canceled` },
        { subject: `Order #${placed.number}: money returned` },
      ])
    })

    test('keeps the status and the pairs of a completed order', async () => {
      const placed = await paidOrder()
      await query("update orders set status = 'COMPLETED'")

      await refund(placed.id)
      await refunded()

      expect(await findState(placed)).toEqual(stateOf('COMPLETED', 'REFUNDED'))
      expect(await findStock()).toEqual([{ stock: STOCK - 1 }])
    })

    test.each(['UNPAID', 'REFUNDED'])(
      'refuses an order that is %s',
      async (status) => {
        const placed = await paidOrder()
        await query(`update orders set payment_status = '${status}'`)

        expect(await refund(placed.id)).toMatchObject(CONFLICT)
        expect(await findState(placed)).toEqual(stateOf('PROCESSING', status))
      },
    )

    test('knows no unknown order', async () => {
      expect(await refund(UNKNOWN_ORDER_ID)).toMatchObject(refusal('NOT_FOUND'))
    })

    test.each([
      ['a guest', null, 'UNAUTHORIZED'],
      ['a manager', 'MANAGER', 'FORBIDDEN'],
      ['a customer', 'USER', 'FORBIDDEN'],
    ])('refuses %s', async (_name, role, code) => {
      const placed = await paidOrder()
      let cookie = ''

      if (role) {
        cookie = await registerCustomer(app, 'u@example.com', 'secret123')
        await query(
          `update users set role = '${role}' where email = 'u@example.com'`,
        )
      }

      expect(await refund(placed.id, cookie)).toMatchObject(refusal(code))
      expect(await findState(placed)).toEqual(stateOf('PROCESSING', 'PAID'))
    })

    test('cancels once and returns once for two calls at once', async () => {
      const placed = await paidOrder()

      await startWhileLocked(
        database,
        LOCK_ORDERS,
        () => refund(placed.id),
        () => refund(placed.id),
      )
      await refunded()

      expect(stripe.created).toHaveLength(1)
      expect(await findStock()).toEqual([{ stock: STOCK }])
      expect(await findState(placed)).toEqual(stateOf('CANCELLED', 'REFUNDED'))
    })

    test('waits for a pending refund and returns nothing twice', async () => {
      const placed = await paidOrder()
      stripe.nextRefundStatus = 'pending'
      await refund(placed.id)
      await refunded()

      await refund(placed.id)
      await refunded()

      expect(stripe.created).toHaveLength(1)
      expect(await findState(placed)).toEqual(stateOf('CANCELLED', 'REFUNDING'))
    })

    test('tries again after a failed refund', async () => {
      const placed = await paidOrder()
      stripe.nextRefundStatus = 'failed'
      await refund(placed.id)
      await refunded()

      expect(await findState(placed)).toEqual(
        stateOf('CANCELLED', 'REFUND_FAILED'),
      )
      expect(await findSubjects()).toEqual([
        { subject: `Order #${placed.number}: canceled` },
      ])

      stripe.nextRefundStatus = 'succeeded'
      await refund(placed.id)
      await refunded()

      expect(await findState(placed)).toEqual(stateOf('CANCELLED', 'REFUNDED'))
    })
  })

  describe('a notification of a refund', () => {
    test('shows a refund of the dashboard and does not cancel', async () => {
      const placed = await paidOrder()
      const made = madeByStripe(placed.session, FULL_PRICE, 'succeeded')

      expect(await notify(app, 'refund.created', made)).toBe(200)

      expect(await findState(placed)).toEqual(stateOf('PROCESSING', 'REFUNDED'))
      expect(await notify(app, 'refund.updated', made)).toBe(200)
      expect(await findSubjects()).toEqual([
        { subject: `Order #${placed.number}: money returned` },
      ])
    })

    test('keeps a partly refunded order paid and returns the rest', async () => {
      const placed = await paidOrder()
      const made = madeByStripe(placed.session, 1000, 'succeeded')

      await notify(app, 'refund.created', made)

      expect(await findState(placed)).toEqual(stateOf('PROCESSING', 'PAID'))

      await refund(placed.id)
      await refunded()

      expect(stripe.created).toMatchObject([{ amount: FULL_PRICE - 1000 }])
      expect(await findState(placed)).toEqual(stateOf('CANCELLED', 'REFUNDED'))
    })

    test('shows a refund that fails after it succeeded', async () => {
      const placed = await paidOrder()
      const made = madeByStripe(placed.session, FULL_PRICE, 'succeeded')
      await notify(app, 'refund.created', made)

      made.status = 'failed'
      await notify(app, 'refund.failed', made)

      expect(await findState(placed)).toEqual(
        stateOf('PROCESSING', 'REFUND_FAILED'),
      )
    })

    test('reads the refunds of Stripe, whatever the event says', async () => {
      const placed = await paidOrder()
      const made = madeByStripe(placed.session, FULL_PRICE, 'succeeded')

      await notify(app, 'refund.created', { ...made, status: 'pending' })

      expect(await findState(placed)).toEqual(stateOf('PROCESSING', 'REFUNDED'))
    })

    test('ignores a refund of a payment that is not ours', async () => {
      const placed = await paidOrder()

      const status = await notify(app, 'refund.created', {
        payment_intent: 'pi_other',
      })

      expect(status).toBe(200)
      expect(await findState(placed)).toEqual(stateOf('PROCESSING', 'PAID'))
    })
  })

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
