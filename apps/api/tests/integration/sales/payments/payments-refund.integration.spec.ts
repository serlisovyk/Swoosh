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
import { registerCustomer } from '@tests/support/utils/account.utils'
import { refusal } from '@tests/support/utils/answers.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { findSizeId, findStock } from '@tests/support/utils/cart.utils'
import { startWhileLocked } from '@tests/support/utils/database.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import {
  FULL_PRICE,
  LOCK_ORDERS,
  STOCK,
  UNKNOWN_ORDER_ID,
} from '@tests/support/utils/orders.constants'
import {
  createOrderProducts,
  insertPromoCode,
  removeSalesData,
  selectRows,
} from '@tests/support/utils/orders.utils'
import type { FakeStripe } from '@tests/support/utils/payments.types'
import {
  fakeStripe,
  findPaymentState,
  findSubjects,
  paymentStateOf,
  placePaidOrder,
  refundOrder,
  waitForRefunds,
} from '@tests/support/utils/payments.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const CONFLICT = refusal('CONFLICT')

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

  describe('refundOrder', () => {
    test('returns the money and cancels a processed order', async () => {
      const placed = await placePaidOrder(app, stripe, size)

      expect(await refundOrder(app, placed.id, admin)).toEqual({
        data: {
          refundOrder: {
            status: 'CANCELLED',
            paymentStatus: 'REFUNDING',
            statusChangedBy: { email: 'admin@example.com' },
          },
        },
      })

      await waitForRefunds(app)

      expect(await findPaymentState(app, placed)).toEqual(
        paymentStateOf('CANCELLED', 'REFUNDED'),
      )
      expect(stripe.created).toMatchObject([{ amount: FULL_PRICE }])
      expect(await findStock(app, size)).toEqual([{ stock: STOCK }])
      expect(await findSubjects(app)).toEqual([
        { subject: `Order #${placed.number}: canceled` },
        { subject: `Order #${placed.number}: money returned` },
      ])
    })

    test('returns the money and cancels a sent order', async () => {
      const placed = await placePaidOrder(app, stripe, size)
      await insertPromoCode(app, { max_uses: 1 })
      await query('update promo_codes set uses = 1')
      await query(
        `update orders set status = 'SENT',
          promo_code_id = (select id from promo_codes)`,
      )

      await refundOrder(app, placed.id, admin)
      await waitForRefunds(app)

      expect(await findPaymentState(app, placed)).toEqual(
        paymentStateOf('CANCELLED', 'REFUNDED'),
      )
      expect(await findStock(app, size)).toEqual([{ stock: STOCK }])
      expect(await selectRows(app, 'select uses from promo_codes')).toEqual([
        { uses: 0 },
      ])
      expect(await findSubjects(app)).toEqual([
        { subject: `Order #${placed.number}: canceled` },
        { subject: `Order #${placed.number}: money returned` },
      ])
    })

    test('keeps the status and the pairs of a completed order', async () => {
      const placed = await placePaidOrder(app, stripe, size)
      await query("update orders set status = 'COMPLETED'")

      await refundOrder(app, placed.id, admin)
      await waitForRefunds(app)

      expect(await findPaymentState(app, placed)).toEqual(
        paymentStateOf('COMPLETED', 'REFUNDED'),
      )
      expect(await findStock(app, size)).toEqual([{ stock: STOCK - 1 }])
    })

    test.each(['UNPAID', 'REFUNDED'])(
      'refuses an order that is %s',
      async (status) => {
        const placed = await placePaidOrder(app, stripe, size)
        await query(`update orders set payment_status = '${status}'`)

        expect(await refundOrder(app, placed.id, admin)).toMatchObject(CONFLICT)
        expect(await findPaymentState(app, placed)).toEqual(
          paymentStateOf('PROCESSING', status),
        )
      },
    )

    test('knows no unknown order', async () => {
      expect(await refundOrder(app, UNKNOWN_ORDER_ID, admin)).toMatchObject(
        refusal('NOT_FOUND'),
      )
    })

    test.each([
      ['a guest', null, 'UNAUTHORIZED'],
      ['a manager', 'MANAGER', 'FORBIDDEN'],
      ['a customer', 'USER', 'FORBIDDEN'],
    ])('refuses %s', async (_name, role, code) => {
      const placed = await placePaidOrder(app, stripe, size)
      let cookie = ''

      if (role) {
        cookie = await registerCustomer(app, 'u@example.com', 'secret123')
        await query(
          `update users set role = '${role}' where email = 'u@example.com'`,
        )
      }

      expect(await refundOrder(app, placed.id, cookie)).toMatchObject(
        refusal(code),
      )
      expect(await findPaymentState(app, placed)).toEqual(
        paymentStateOf('PROCESSING', 'PAID'),
      )
    })

    test('cancels once and returns once for two calls at once', async () => {
      const placed = await placePaidOrder(app, stripe, size)

      await startWhileLocked(
        database,
        LOCK_ORDERS,
        () => refundOrder(app, placed.id, admin),
        () => refundOrder(app, placed.id, admin),
      )
      await waitForRefunds(app)

      expect(stripe.created).toHaveLength(1)
      expect(await findStock(app, size)).toEqual([{ stock: STOCK }])
      expect(await findPaymentState(app, placed)).toEqual(
        paymentStateOf('CANCELLED', 'REFUNDED'),
      )
    })

    test('waits for a pending refund and returns nothing twice', async () => {
      const placed = await placePaidOrder(app, stripe, size)
      stripe.nextRefundStatus = 'pending'
      await refundOrder(app, placed.id, admin)
      await waitForRefunds(app)

      await refundOrder(app, placed.id, admin)
      await waitForRefunds(app)

      expect(stripe.created).toHaveLength(1)
      expect(await findPaymentState(app, placed)).toEqual(
        paymentStateOf('CANCELLED', 'REFUNDING'),
      )
    })

    test('tries again after a failed refund', async () => {
      const placed = await placePaidOrder(app, stripe, size)
      stripe.nextRefundStatus = 'failed'
      await refundOrder(app, placed.id, admin)
      await waitForRefunds(app)

      expect(await findPaymentState(app, placed)).toEqual(
        paymentStateOf('CANCELLED', 'REFUND_FAILED'),
      )
      expect(await findSubjects(app)).toEqual([
        { subject: `Order #${placed.number}: canceled` },
      ])

      stripe.nextRefundStatus = 'succeeded'
      await refundOrder(app, placed.id, admin)
      await waitForRefunds(app)

      expect(await findPaymentState(app, placed)).toEqual(
        paymentStateOf('CANCELLED', 'REFUNDED'),
      )
    })
  })
})
