import { randomUUID } from 'node:crypto'
import type { INestApplication } from '@nestjs/common'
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
import { StripeRequestError, StripeService } from '@/modules/payments'
import { askAs, registerCustomer } from '@/tests/utils/account.utils'
import { createTestApp } from '@/tests/utils/app.utils'
import { acceptCaptcha } from '@/tests/utils/captcha.utils'
import { addToCart, findSizeId, refusal } from '@/tests/utils/cart.utils'
import { resetDatabase, startWhileLocked } from '@/tests/utils/database.utils'
import { createJobsApp, waitForAllJobs } from '@/tests/utils/jobs.utils'
import {
  CHANGE_ORDER_STATUS,
  FULL_PRICE,
  PICKUP_ORDER,
} from '@/tests/utils/orders.constants'
import {
  createOrderProducts,
  findToken,
  selectRows,
  sendOrder,
} from '@/tests/utils/orders.utils'
import { PAY_ORDER, PAYMENT_STATUS_OF } from '@/tests/utils/payments.constants'
import type { FakeSession, FakeStripe } from '@/tests/utils/payments.types'
import { fakeStripe, notify, toPaidSession } from '@/tests/utils/payments.utils'
import { acceptEveryCall } from '@/tests/utils/throttler.utils'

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

const CONFLICT = refusal('CONFLICT')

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
})
