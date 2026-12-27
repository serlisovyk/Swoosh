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
import { OrderPaymentService } from '@/modules/sales/orders'
import { StripeRequestError, StripeService } from '@/modules/sales/payments'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { findSizeId } from '@tests/support/utils/cart.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import { FULL_PRICE, STOCK } from '@tests/support/utils/orders.constants'
import {
  createOrderProducts,
  removeSalesData,
  selectRows,
} from '@tests/support/utils/orders.utils'
import type {
  FakeRefund,
  FakeStripe,
  PaidOrder,
} from '@tests/support/utils/payments.types'
import {
  ageRefunds,
  fakeStripe,
  findPaymentState,
  findSubjects,
  forgetLetters,
  madeByStripe,
  notify,
  paymentStateOf,
  placePaidOrder,
  refundOrder,
  runRefundsCheck,
  waitForRefunds,
} from '@tests/support/utils/payments.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

interface PendingRefund extends PaidOrder {
  refund: FakeRefund
}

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
    await database.db.$client.query(`update product_sizes set stock = ${STOCK}`)
  })

  afterEach(() => void jest.restoreAllMocks())

  afterAll(() => app.close())

  async function startPendingRefund(): Promise<PendingRefund> {
    const placed = await placePaidOrder(app, stripe, size)
    stripe.nextRefundStatus = 'pending'
    await refundOrder(app, placed.id, admin)
    await waitForRefunds(app)
    await forgetLetters(app)

    const refund = stripe.created.at(-1)

    if (!refund) throw new Error('No refund was made')

    return { ...placed, refund }
  }

  async function ageFirst({ id }: PaidOrder): Promise<void> {
    await database.db.$client.query(
      `update orders set payment_status_checked_at = now() - interval '20 min'
        where id = $1`,
      [id],
    )
  }

  describe('the check of refunds', () => {
    test('runs every 5 minutes', async () => {
      expect(
        await selectRows(
          app,
          "select cron from pgboss.schedule where name = 'check-refunds'",
        ),
      ).toEqual([{ cron: '*/5 * * * *' }])
    })

    test('marks the money returned once when no notification came', async () => {
      const placed = await startPendingRefund()
      placed.refund.status = 'succeeded'
      await ageRefunds(app)

      await runRefundsCheck(app)
      await ageRefunds(app)
      await runRefundsCheck(app)
      const answer = await notify(app, 'refund.updated', placed.refund)

      expect(answer).toBe(200)
      expect(await findPaymentState(app, placed)).toEqual(
        paymentStateOf('CANCELLED', 'REFUNDED'),
      )
      expect(await findSubjects(app)).toEqual([
        { subject: `Order #${placed.number}: money returned` },
      ])
    })

    test('marks a refund that failed', async () => {
      const placed = await startPendingRefund()
      placed.refund.status = 'failed'
      await ageRefunds(app)

      await runRefundsCheck(app)

      expect(await findPaymentState(app, placed)).toEqual(
        paymentStateOf('CANCELLED', 'REFUND_FAILED'),
      )
      expect(await findSubjects(app)).toEqual([])
    })

    test('leaves a refund that is still on its way', async () => {
      const placed = await startPendingRefund()
      await ageRefunds(app)

      await runRefundsCheck(app)

      expect(await findPaymentState(app, placed)).toEqual(
        paymentStateOf('CANCELLED', 'REFUNDING'),
      )
    })

    test('does not ask about a refund started just now', async () => {
      const placed = await placePaidOrder(app, stripe, size)
      await ageRefunds(app)
      stripe.nextRefundStatus = 'pending'
      await refundOrder(app, placed.id, admin)
      await waitForRefunds(app)
      const list = jest.spyOn(app.get(StripeService), 'listRefunds')
      list.mockClear()

      await runRefundsCheck(app)

      expect(list).not.toHaveBeenCalled()
    })

    test('checks a refund that was made in the dashboard', async () => {
      const placed = await placePaidOrder(app, stripe, size)
      const made = madeByStripe(stripe, placed.session, FULL_PRICE, 'pending')
      await notify(app, 'refund.created', made)
      made.status = 'succeeded'
      await ageRefunds(app)

      await runRefundsCheck(app)

      expect(await findPaymentState(app, placed)).toEqual(
        paymentStateOf('PROCESSING', 'REFUNDED'),
      )
    })

    test('makes no refund when Stripe has none', async () => {
      const placed = await startPendingRefund()
      stripe.refunds.clear()
      await ageRefunds(app)

      await runRefundsCheck(app)

      expect(stripe.created).toHaveLength(1)
      expect(await findPaymentState(app, placed)).toEqual(
        paymentStateOf('CANCELLED', 'REFUNDING'),
      )
    })

    test('finishes at the next turn after Stripe did not answer', async () => {
      const placed = await startPendingRefund()
      placed.refund.status = 'succeeded'
      await ageRefunds(app)
      jest
        .spyOn(app.get(StripeService), 'listRefunds')
        .mockRejectedValueOnce(new StripeRequestError('down', undefined))

      await runRefundsCheck(app)

      expect(await findPaymentState(app, placed)).toEqual(
        paymentStateOf('CANCELLED', 'REFUNDING'),
      )

      await ageRefunds(app)
      await runRefundsCheck(app)

      expect(await findPaymentState(app, placed)).toEqual(
        paymentStateOf('CANCELLED', 'REFUNDED'),
      )
    })

    test('goes on when one refund can not be checked', async () => {
      const first = await startPendingRefund()
      const second = await startPendingRefund()
      second.refund.status = 'succeeded'
      await ageRefunds(app)
      await ageFirst(first)
      jest
        .spyOn(app.get(StripeService), 'listRefunds')
        .mockRejectedValueOnce(new StripeRequestError('down', undefined))

      await runRefundsCheck(app)

      expect(await findPaymentState(app, first)).toEqual(
        paymentStateOf('CANCELLED', 'REFUNDING'),
      )
      expect(await findPaymentState(app, second)).toEqual(
        paymentStateOf('CANCELLED', 'REFUNDED'),
      )
    })

    test('gives the later ones their turn past pending ones', async () => {
      const orders = app.get(OrderPaymentService)
      const findDue = orders.findRefundingIds.bind(orders)
      jest
        .spyOn(orders, 'findRefundingIds')
        .mockImplementation((before) => findDue(before, 1))
      const first = await startPendingRefund()
      const second = await startPendingRefund()
      second.refund.status = 'succeeded'
      await ageRefunds(app)
      await ageFirst(first)

      await runRefundsCheck(app)
      await runRefundsCheck(app)

      expect(await findPaymentState(app, second)).toEqual(
        paymentStateOf('CANCELLED', 'REFUNDED'),
      )
    })

    test('tells once when a notification comes at the same time', async () => {
      const placed = await startPendingRefund()
      placed.refund.status = 'succeeded'
      await ageRefunds(app)
      const bothAsked = Promise.withResolvers<void>()
      let asked = 0
      jest
        .spyOn(app.get(StripeService), 'listRefunds')
        .mockImplementation(async () => {
          asked += 1

          if (asked === 2) bothAsked.resolve()

          await bothAsked.promise

          return [placed.refund]
        })

      const [, answer] = await Promise.all([
        runRefundsCheck(app),
        notify(app, 'refund.updated', placed.refund),
      ])

      expect(answer).toBe(200)
      expect(await findPaymentState(app, placed)).toEqual(
        paymentStateOf('CANCELLED', 'REFUNDED'),
      )
      expect(await findSubjects(app)).toEqual([
        { subject: `Order #${placed.number}: money returned` },
      ])
    })

    test('does nothing without the keys of Stripe', async () => {
      const placed = await startPendingRefund()
      placed.refund.status = 'succeeded'
      await ageRefunds(app)
      jest
        .spyOn(app.get(StripeService), 'isSetUp', 'get')
        .mockReturnValue(false)

      await runRefundsCheck(app)

      expect(await findPaymentState(app, placed)).toEqual(
        paymentStateOf('CANCELLED', 'REFUNDING'),
      )
    })
  })
})
