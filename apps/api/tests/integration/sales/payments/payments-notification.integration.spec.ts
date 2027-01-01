import { type INestApplication, Logger } from '@nestjs/common'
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
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { findSizeId, findStock } from '@tests/support/utils/cart.utils'
import { startWhileLocked } from '@tests/support/utils/database.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import {
  FULL_PRICE,
  LOCK_ORDERS,
  STOCK,
} from '@tests/support/utils/orders.constants'
import {
  createOrderProducts,
  removeSalesData,
} from '@tests/support/utils/orders.utils'
import { COMPLETED, EXPIRED } from '@tests/support/utils/payments.constants'
import type {
  FakeStripe,
  PlacedOrder,
} from '@tests/support/utils/payments.types'
import {
  cancelOrder,
  fakeStripe,
  findPayments,
  findPaymentState,
  findSubjects,
  forgetLetters,
  madeByStripe,
  notify,
  openSession,
  paymentStateOf,
  placeOnlineOrder,
  toPaidSession,
  waitForRefunds,
} from '@tests/support/utils/payments.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

describe('online payment', () => {
  let app: INestApplication
  let database: DatabaseService
  let stripe: FakeStripe
  let admin: string
  let size: string

  beforeAll(async () => {
    app = await createAppOnEmptyDatabase()
    database = app.get(DatabaseService)

    admin = await createOrderProducts(app)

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

  describe('a notification', () => {
    test('marks the order paid and writes to the buyer', async () => {
      const placed = await order()
      const session = await openSession(app, stripe, placed)
      await forgetLetters(app)

      expect(await notify(app, COMPLETED, toPaidSession(session))).toBe(200)

      expect(await findPaymentState(app, placed)).toEqual(
        paymentStateOf('PROCESSING', 'PAID'),
      )
      expect(await findPayments(app)).toEqual([{ status: 'PAID' }])
      expect(await findSubjects(app)).toEqual([
        { subject: `Order #${placed.number}: payment received` },
      ])
    })

    test('changes nothing when it comes again', async () => {
      const placed = await order()
      const session = await openSession(app, stripe, placed)
      await forgetLetters(app)

      await notify(app, COMPLETED, toPaidSession(session))

      expect(await notify(app, COMPLETED, toPaidSession(session))).toBe(200)
      expect(await findSubjects(app)).toHaveLength(1)
      expect(await findPayments(app)).toEqual([{ status: 'PAID' }])
    })

    test('writes one letter for the same notification twice at once', async () => {
      const placed = await order()
      const session = await openSession(app, stripe, placed)
      await forgetLetters(app)

      await startWhileLocked(
        database,
        LOCK_ORDERS,
        () => notify(app, COMPLETED, toPaidSession(session)),
        () => notify(app, COMPLETED, toPaidSession(session)),
      )

      expect(await findSubjects(app)).toHaveLength(1)
      expect(stripe.created).toHaveLength(0)
    })

    test('closes the attempt of an expired session', async () => {
      const session = await openSession(app, stripe, await order())

      expect(await notify(app, EXPIRED, session)).toBe(200)
      expect(await findPayments(app)).toEqual([{ status: 'EXPIRED' }])
    })

    test('takes a payment that comes after the expiry', async () => {
      const placed = await order()
      const session = await openSession(app, stripe, placed)

      await notify(app, EXPIRED, session)
      await notify(app, COMPLETED, toPaidSession(session))

      expect(await findPayments(app)).toEqual([{ status: 'PAID' }])
      expect(await findPaymentState(app, placed)).toMatchObject(
        paymentStateOf('PROCESSING', 'PAID'),
      )
    })

    test('keeps a paid attempt when the expiry comes late', async () => {
      const session = await openSession(app, stripe, await order())

      await notify(app, COMPLETED, toPaidSession(session))
      await notify(app, EXPIRED, session)

      expect(await findPayments(app)).toEqual([{ status: 'PAID' }])
    })

    test.each([
      ['a session that has no money yet', COMPLETED, {}],
      ['a session of someone else', COMPLETED, { id: 'cs_test_other' }],
      ['an event of another kind', 'payment_intent.created', {}],
    ])('ignores %s', async (_name, type, changes) => {
      const placed = await order()
      const session = await openSession(app, stripe, placed)
      const sent =
        'id' in changes ? { ...toPaidSession(session), ...changes } : session

      expect(await notify(app, type, sent)).toBe(200)
      expect(await findPaymentState(app, placed)).toMatchObject(
        paymentStateOf('PROCESSING', 'UNPAID'),
      )
    })

    test.each([
      ['no signature', { signature: '' }],
      ['a signature of another secret', { secret: 'whsec_other' }],
      ['an old signature', { timestamp: 1_700_000_000 }],
      ['a made up signature', { signature: 't=1,v1=abc' }],
    ])('refuses %s', async (_name, changes) => {
      const placed = await order()
      const session = await openSession(app, stripe, placed)

      expect(
        await notify(app, COMPLETED, toPaidSession(session), changes),
      ).toBe(400)
      expect(await findPaymentState(app, placed)).toMatchObject(
        paymentStateOf('PROCESSING', 'UNPAID'),
      )
    })

    test('answers 500 while the database fails, so Stripe sends it again', async () => {
      const session = await openSession(app, stripe, await order())
      jest
        .spyOn(database.db, 'transaction')
        .mockRejectedValueOnce(new Error('the database is down'))

      expect(await notify(app, COMPLETED, toPaidSession(session))).toBe(500)
      expect(await notify(app, COMPLETED, toPaidSession(session))).toBe(200)
      expect(await findPayments(app)).toEqual([{ status: 'PAID' }])
    })

    test.each([
      ['sum', { amount_total: FULL_PRICE - 1 }],
      ['currency', { currency: 'eur' }],
    ])('returns a payment of another %s', async (_name, changes) => {
      const placed = await order()
      const session = await openSession(app, stripe, placed)

      await notify(app, COMPLETED, { ...toPaidSession(session), ...changes })
      await waitForRefunds(app)

      expect(await findPaymentState(app, placed)).toMatchObject(
        paymentStateOf('PROCESSING', 'UNPAID'),
      )
      expect(await findPayments(app)).toEqual([{ status: 'REJECTED' }])
      expect(stripe.created).toHaveLength(1)
    })

    test('returns a second payment and leaves the order as it is', async () => {
      const placed = await order()
      const first = await openSession(app, stripe, placed)
      await notify(app, EXPIRED, first)
      const second = await openSession(app, stripe, placed)
      await notify(app, COMPLETED, toPaidSession(second))
      await forgetLetters(app)

      await notify(app, COMPLETED, toPaidSession(first))
      await waitForRefunds(app)

      expect(await findPaymentState(app, placed)).toMatchObject(
        paymentStateOf('PROCESSING', 'PAID'),
      )
      expect(await findPayments(app)).toEqual([
        { status: 'REJECTED' },
        { status: 'PAID' },
      ])
      expect(stripe.created).toMatchObject([
        { payment_intent: first.payment_intent },
      ])
      expect(await findSubjects(app)).toEqual([])
    })

    test.each(['failed', 'canceled'] as const)(
      'logs the return of rejected money that is %s',
      async (refundStatus) => {
        const placed = await order()
        const session = await openSession(app, stripe, placed)
        const log = jest.spyOn(Logger.prototype, 'error')
        stripe.nextRefundStatus = refundStatus

        await notify(app, COMPLETED, {
          ...toPaidSession(session),
          currency: 'eur',
        })
        await waitForRefunds(app)

        expect(log).toHaveBeenCalledWith(
          'The return of rejected money failed: use the dashboard of Stripe',
          { orderId: placed.id },
        )
      },
    )

    test('shows a refund that was made before the payment was known', async () => {
      const placed = await order()
      const session = await openSession(app, stripe, placed)
      madeByStripe(stripe, session, FULL_PRICE, 'succeeded')

      await notify(app, COMPLETED, toPaidSession(session))

      expect(await findPaymentState(app, placed)).toEqual(
        paymentStateOf('PROCESSING', 'REFUNDED'),
      )
    })

    test('returns the money of a cancelled order by itself', async () => {
      const placed = await order()
      const session = await openSession(app, stripe, placed)
      await cancelOrder(app, admin, placed.id)
      await forgetLetters(app)

      await notify(app, COMPLETED, toPaidSession(session))
      await waitForRefunds(app)

      expect(await findPaymentState(app, placed)).toEqual(
        paymentStateOf('CANCELLED', 'REFUNDED'),
      )
      expect(stripe.created).toMatchObject([{ amount: FULL_PRICE }])
      expect(await findStock(app, size)).toEqual([{ stock: STOCK }])
      expect(await findSubjects(app)).toEqual([
        { subject: `Order #${placed.number}: money returned` },
      ])
    })

    test('never leaves a cancelled order with the money kept', async () => {
      const placed = await order()
      const session = await openSession(app, stripe, placed)

      await startWhileLocked(
        database,
        LOCK_ORDERS,
        () => cancelOrder(app, admin, placed.id),
        () => notify(app, COMPLETED, toPaidSession(session)),
      )
      await waitForRefunds(app)

      const state = await findPaymentState(app, placed)

      expect([
        paymentStateOf('PROCESSING', 'PAID'),
        paymentStateOf('CANCELLED', 'REFUNDED'),
      ]).toContainEqual(state)
    })
  })
})
