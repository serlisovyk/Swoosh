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
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { findSizeId } from '@tests/support/utils/cart.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import { FULL_PRICE, STOCK } from '@tests/support/utils/orders.constants'
import {
  createOrderProducts,
  removeSalesData,
} from '@tests/support/utils/orders.utils'
import type { FakeStripe } from '@tests/support/utils/payments.types'
import {
  fakeStripe,
  findPaymentState,
  findSubjects,
  madeByStripe,
  notify,
  paymentStateOf,
  placePaidOrder,
  refundOrder,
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

  afterEach(() => {
    jest.restoreAllMocks()
  })

  afterAll(async () => {
    await app.close()
  })

  async function query(text: string): Promise<void> {
    await database.db.$client.query(text)
  }

  describe('a notification of a refund', () => {
    test('shows a refund of the dashboard and does not cancel', async () => {
      const placed = await placePaidOrder(app, stripe, size)
      const made = madeByStripe(stripe, placed.session, FULL_PRICE, 'succeeded')

      expect(await notify(app, 'refund.created', made)).toBe(200)

      expect(await findPaymentState(app, placed)).toEqual(
        paymentStateOf('PROCESSING', 'REFUNDED'),
      )
      expect(await notify(app, 'refund.updated', made)).toBe(200)
      expect(await findSubjects(app)).toEqual([
        { subject: `Order #${placed.number}: money returned` },
      ])
    })

    test('keeps a partly refunded order paid and returns the rest', async () => {
      const placed = await placePaidOrder(app, stripe, size)
      const made = madeByStripe(stripe, placed.session, 1000, 'succeeded')

      await notify(app, 'refund.created', made)

      expect(await findPaymentState(app, placed)).toEqual(
        paymentStateOf('PROCESSING', 'PAID'),
      )

      await refundOrder(app, placed.id, admin)
      await waitForRefunds(app)

      expect(stripe.created).toMatchObject([{ amount: FULL_PRICE - 1000 }])
      expect(await findPaymentState(app, placed)).toEqual(
        paymentStateOf('CANCELLED', 'REFUNDED'),
      )
    })

    test('shows a refund that fails after it succeeded', async () => {
      const placed = await placePaidOrder(app, stripe, size)
      const made = madeByStripe(stripe, placed.session, FULL_PRICE, 'succeeded')
      await notify(app, 'refund.created', made)

      made.status = 'failed'
      await notify(app, 'refund.failed', made)

      expect(await findPaymentState(app, placed)).toEqual(
        paymentStateOf('PROCESSING', 'REFUND_FAILED'),
      )
    })

    test('reads the refunds of Stripe, whatever the event says', async () => {
      const placed = await placePaidOrder(app, stripe, size)
      const made = madeByStripe(stripe, placed.session, FULL_PRICE, 'succeeded')

      await notify(app, 'refund.created', { ...made, status: 'pending' })

      expect(await findPaymentState(app, placed)).toEqual(
        paymentStateOf('PROCESSING', 'REFUNDED'),
      )
    })

    test('ignores a refund of a payment that is not ours', async () => {
      const placed = await placePaidOrder(app, stripe, size)

      const status = await notify(app, 'refund.created', {
        payment_intent: 'pi_other',
      })

      expect(status).toBe(200)
      expect(await findPaymentState(app, placed)).toEqual(
        paymentStateOf('PROCESSING', 'PAID'),
      )
    })
  })
})
