import { randomUUID } from 'node:crypto'
import type { INestApplication } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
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
import type { AppEnv } from '@/common/config'
import { DatabaseService } from '@/common/database'
import { StripeRequestError, StripeService } from '@/modules/sales/payments'
import { registerCustomer } from '@tests/support/utils/account.utils'
import { refusal } from '@tests/support/utils/answers.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { findSizeId } from '@tests/support/utils/cart.utils'
import { startWhileLocked } from '@tests/support/utils/database.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import {
  FULL_PRICE,
  LOCK_ORDERS,
  PICKUP_ORDER,
  STOCK,
} from '@tests/support/utils/orders.constants'
import {
  createOrderProducts,
  removeSalesData,
} from '@tests/support/utils/orders.utils'
import { OVERDUE_AGE } from '@tests/support/utils/payments.constants'
import type {
  FakeStripe,
  PlacedOrder,
} from '@tests/support/utils/payments.types'
import {
  ageOrders,
  endPages,
  fakeStripe,
  findPayments,
  findPaymentState,
  openSession,
  paymentStateOf,
  payOrder,
  placeOnlineOrder,
  toPaidSession,
} from '@tests/support/utils/payments.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const CONFLICT = refusal('CONFLICT')

describe('online payment', () => {
  let app: INestApplication
  let database: DatabaseService
  let stripe: FakeStripe
  let size: string

  beforeAll(async () => {
    app = await createAppOnEmptyDatabase()
    database = app.get(DatabaseService)

    await createOrderProducts(app)

    size = await findSizeId(app, 'Green', 40)
  })

  beforeEach(async () => {
    acceptCaptcha()
    acceptEveryCall()
    stripe = fakeStripe(app)

    await removeSalesData(app)
    await query(`update product_sizes set stock = ${STOCK}`)
  })

  afterEach(() => void jest.restoreAllMocks())

  afterAll(() => app.close())

  async function query(text: string): Promise<void> {
    await database.db.$client.query(text)
  }

  function order(input: object = {}, cookie = ''): Promise<PlacedOrder> {
    return placeOnlineOrder(app, size, input, cookie)
  }

  describe('payOrder', () => {
    test('answers the page of a session for the link of the letter', async () => {
      const placed = await order()

      const reply = await payOrder(app, { token: placed.token })

      expect(reply).toEqual({
        data: { payOrder: { url: 'https://checkout.stripe.test/1' } },
      })
      expect(await findPayments(app)).toEqual([{ status: 'OPEN' }])
    })

    test('asks Stripe for cards, the total and the number of the order', async () => {
      const placed = await order()

      await payOrder(app, { token: placed.token })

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

      expect(await payOrder(app, { requestId })).toMatchObject({
        data: { payOrder: { url: expect.any(String) } },
      })
    })

    test('lets the owner pay by the id, and nobody else', async () => {
      const owner = await registerCustomer(app, 'o@example.com', 'secret123')
      const other = await registerCustomer(app, 'x@example.com', 'secret123')
      const { id } = await order({}, owner)

      expect(await payOrder(app, { orderId: id }, other)).toMatchObject(
        refusal('NOT_FOUND'),
      )
      expect(await payOrder(app, { orderId: id })).toMatchObject(
        refusal('NOT_FOUND'),
      )
      expect(await payOrder(app, { orderId: id }, owner)).toMatchObject({
        data: { payOrder: { url: expect.any(String) } },
      })
    })

    test.each(['token', 'requestId'])(
      'knows no order for a %s',
      async (name) => {
        await order()

        expect(await payOrder(app, { [name]: randomUUID() })).toMatchObject(
          refusal('NOT_FOUND'),
        )
      },
    )

    test.each([
      ['no proof', {}],
      ['two proofs', { token: 'a-token', requestId: randomUUID() }],
    ])('refuses %s', async (_name, input) => {
      expect(await payOrder(app, input)).toMatchObject({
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

      expect(await payOrder(app, { token })).toMatchObject(CONFLICT)
      expect(stripe.sessions).toHaveLength(0)
    })

    test('answers the same page to a second call', async () => {
      const { token } = await order()

      const first = await payOrder(app, { token })
      const second = await payOrder(app, { token })

      expect(second).toEqual(first)
      expect(stripe.sessions).toHaveLength(1)
    })

    test('answers one page to two calls at once', async () => {
      const { token } = await order()

      const results = await startWhileLocked(
        database,
        LOCK_ORDERS,
        () => payOrder(app, { token }),
        () => payOrder(app, { token }),
      )

      const [first, second] = results

      expect(first).toEqual(second)
      expect(JSON.stringify(first)).toContain('https://checkout.stripe.test/1')
      expect(await findPayments(app)).toEqual([{ status: 'OPEN' }])
    })

    test('closes the attempt that Stripe refused and makes another', async () => {
      const { token } = await order()
      jest
        .spyOn(app.get(StripeService), 'createSession')
        .mockRejectedValueOnce(new StripeRequestError('a refusal', undefined))

      expect(await payOrder(app, { token })).toMatchObject(refusal('INTERNAL'))
      expect(await findPayments(app)).toEqual([{ status: 'EXPIRED' }])
      expect(await payOrder(app, { token })).toMatchObject({
        data: { payOrder: { url: expect.any(String) } },
      })
    })

    test('leaves no open attempt when Stripe is not set up', async () => {
      const placed = await order()
      const withoutKeys = new StripeService(new ConfigService<AppEnv, true>({}))

      jest
        .spyOn(app.get(StripeService), 'createSession')
        .mockImplementation((request, key) =>
          withoutKeys.createSession(request, key),
        )

      await payOrder(app, { token: placed.token })

      expect(await findPayments(app)).toEqual([{ status: 'EXPIRED' }])
    })

    test('keeps the attempt whose key is in use', async () => {
      const { token } = await order()
      jest
        .spyOn(app.get(StripeService), 'createSession')
        .mockRejectedValueOnce(
          new StripeRequestError('in use', 'idempotency_key_in_use'),
        )

      await payOrder(app, { token })

      expect(await findPayments(app)).toEqual([{ status: 'OPEN' }])
    })

    test('makes a new page when the hour of the last one is over', async () => {
      const placed = await order()
      const session = await openSession(app, stripe, placed)
      await endPages(app)

      const reply = await payOrder(app, { token: placed.token })

      expect(reply).toMatchObject({
        data: { payOrder: { url: 'https://checkout.stripe.test/2' } },
      })
      expect(session.status).toBe('expired')
      expect(await findPayments(app)).toEqual([
        { status: 'EXPIRED' },
        { status: 'OPEN' },
      ])
    })

    test('takes the money of an old page instead of making a new one', async () => {
      const placed = await order()
      const session = await openSession(app, stripe, placed)
      Object.assign(session, toPaidSession(session))
      await endPages(app)

      expect(await payOrder(app, { token: placed.token })).toMatchObject(
        CONFLICT,
      )
      expect(stripe.sessions).toHaveLength(1)
      expect(await findPaymentState(app, placed)).toEqual(
        paymentStateOf('PROCESSING', 'PAID'),
      )
    })

    test('keeps the new page when a slow call finds the old one over', async () => {
      const placed = await order()
      await openSession(app, stripe, placed)
      await endPages(app)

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

      const slow = payOrder(app, { token: placed.token })
      await reached.promise
      const fast = await payOrder(app, { token: placed.token })
      released.resolve()

      expect(await slow).toEqual(fast)
      expect(stripe.sessions.at(-1)?.status).toBe('open')
      expect(await findPayments(app)).toEqual([
        { status: 'EXPIRED' },
        { status: 'OPEN' },
      ])
    })

    test('makes no new page for an order that waited too long', async () => {
      const { token } = await order()
      await ageOrders(app, OVERDUE_AGE)

      const reply = await payOrder(app, { token })

      expect(reply).toMatchObject(CONFLICT)
      expect(stripe.sessions).toHaveLength(0)
      expect(await findPayments(app)).toEqual([])
    })

    test('still answers a good page of an order that waited too long', async () => {
      const { token } = await order()
      const first = await payOrder(app, { token })
      await ageOrders(app, OVERDUE_AGE)

      const second = await payOrder(app, { token })

      expect(second).toEqual(first)
    })

    test('takes 10 calls a minute from one address', async () => {
      jest.restoreAllMocks()
      const requestId = randomUUID()

      for (let call = 0; call < 10; call += 1)
        await payOrder(app, { requestId })

      expect(await payOrder(app, { requestId })).toMatchObject(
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
      await payOrder(app, { token })
      await query("update payments set expires_at = now() + interval '10 min'")

      await payOrder(app, { token })

      expect(await findPayments(app)).toEqual([
        { status: 'EXPIRED' },
        { status: 'OPEN' },
      ])
    })
  })
})
