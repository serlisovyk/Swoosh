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
import { STOCK } from '@tests/support/utils/orders.constants'
import {
  createOrderProducts,
  removeSalesData,
} from '@tests/support/utils/orders.utils'
import { COMPLETED } from '@tests/support/utils/payments.constants'
import type { FakeStripe } from '@tests/support/utils/payments.types'
import {
  fakeStripe,
  findPayments,
  notify,
  openSession,
  placeOnlineOrder,
  placePaidOrder,
  refundOrder,
  toPaidSession,
  waitForRefunds,
} from '@tests/support/utils/payments.utils'
import {
  failAfterMessage,
  forgetMessages,
  readQueuedMessages,
} from '@tests/support/utils/telegram.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

describe('the messages about the money of an order', () => {
  let app: INestApplication
  let stripe: FakeStripe
  let admin: string
  let size: string

  beforeAll(async () => {
    app = await createAppOnEmptyDatabase()

    admin = await createOrderProducts(app)

    size = await findSizeId(app, 'Green', 40)
  })

  beforeEach(async () => {
    acceptCaptcha()
    acceptEveryCall()
    stripe = fakeStripe(app)

    await removeSalesData(app)
    await app
      .get(DatabaseService)
      .db.$client.query(`update product_sizes set stock = ${STOCK}`)
  })

  afterEach(() => void jest.restoreAllMocks())

  afterAll(() => app.close())

  test('tells of a payment once, also when Stripe repeats itself', async () => {
    const placed = await placeOnlineOrder(app, size)
    const session = await openSession(app, stripe, placed)
    await forgetMessages(app)

    await notify(app, COMPLETED, toPaidSession(session))
    await notify(app, COMPLETED, toPaidSession(session))

    expect(await readQueuedMessages(app)).toEqual([
      `💰 Order #${placed.number} paid\nAmount: $100.01`,
    ])
  })

  test('tells of money returned', async () => {
    const { id, number } = await placePaidOrder(app, stripe, size)
    await forgetMessages(app)

    await refundOrder(app, id, admin)
    await waitForRefunds(app)

    expect(await readQueuedMessages(app)).toEqual([
      `↩️ Order #${number} refunded\nAmount: $100.01`,
    ])
  })

  test('is not left by a payment that is not saved', async () => {
    const placed = await placeOnlineOrder(app, size)
    const session = await openSession(app, stripe, placed)
    await forgetMessages(app)
    failAfterMessage(app)

    expect(await notify(app, COMPLETED, toPaidSession(session))).toBe(500)

    expect(await findPayments(app)).toEqual([{ status: 'OPEN' }])
    expect(await readQueuedMessages(app)).toEqual([])
  })
})
