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
import { refusal } from '@tests/support/utils/answers.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { addToCart, findSizeId } from '@tests/support/utils/cart.utils'
import { queryRows } from '@tests/support/utils/database.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import {
  failAfterNotification,
  findEvents,
  forgetNotifications,
} from '@tests/support/utils/notifications.utils'
import {
  FULL_PRICE,
  PICKUP_ORDER,
  STOCK,
} from '@tests/support/utils/orders.constants'
import {
  createOrderProducts,
  removeSalesData,
  sendOrder,
} from '@tests/support/utils/orders.utils'
import type { FakeStripe } from '@tests/support/utils/payments.types'
import {
  fakeStripe,
  findPaymentState,
  madeByStripe,
  notify,
  paymentStateOf,
  placeOnlineOrder,
  placePaidOrder,
  refundOrder,
  waitForRefunds,
} from '@tests/support/utils/payments.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const CASH_ORDER = { ...PICKUP_ORDER, expectedTotal: FULL_PRICE }

function placed({ id, number }: { id: string; number: number }): object {
  return {
    event: 'ORDER_PLACED',
    subjectId: id,
    subjectName: String(number),
  }
}

function refundFailed({ id, number }: { id: string; number: number }): object {
  return {
    event: 'REFUND_FAILED',
    subjectId: id,
    subjectName: String(number),
  }
}

describe('the notifications about orders', () => {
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
    await forgetNotifications(app)
    await database.db.$client.query(`update product_sizes set stock = ${STOCK}`)
  })

  afterEach(() => void jest.restoreAllMocks())

  afterAll(() => app.close())

  function findOrders(): Promise<{ id: string; number: number }[]> {
    return queryRows(database, 'select id, number from orders')
  }

  test('tells once of an order, also when it is sent again', async () => {
    const { cookie } = await addToCart(app, size, 1)
    const input = { ...CASH_ORDER, requestId: randomUUID() }

    await sendOrder(app, input, cookie)
    await sendOrder(app, input, cookie)

    const [order] = await findOrders()

    expect(await findEvents(app)).toEqual([order && placed(order)])
  })

  test('tells of an online order before it is paid', async () => {
    const order = await placeOnlineOrder(app, size)

    expect(await findEvents(app)).toEqual([placed(order)])
  })

  test('leaves no order and no event when the order is not saved', async () => {
    const { cookie } = await addToCart(app, size, 1)
    failAfterNotification(app)

    const { body } = await sendOrder(app, CASH_ORDER, cookie)

    expect(body).toMatchObject(refusal('INTERNAL'))
    expect(await findOrders()).toEqual([])
    expect(await findEvents(app)).toEqual([])
  })

  test('tells once of a refund that failed', async () => {
    const order = await placePaidOrder(app, stripe, size)
    stripe.nextRefundStatus = 'failed'

    await refundOrder(app, order.id, admin)
    await waitForRefunds(app)
    const made = madeByStripe(stripe, order.session, FULL_PRICE, 'failed')
    await notify(app, 'refund.failed', made)

    expect(await findEvents(app)).toEqual([placed(order), refundFailed(order)])
  })

  test('tells again of a refund that was tried and failed again', async () => {
    const order = await placePaidOrder(app, stripe, size)
    stripe.nextRefundStatus = 'failed'

    for (const attempt of [1, 2]) {
      await refundOrder(app, order.id, admin)
      await waitForRefunds(app)

      expect(await findEvents(app)).toHaveLength(attempt + 1)
    }
  })

  test('says nothing of a refund that went through', async () => {
    const order = await placePaidOrder(app, stripe, size)

    await refundOrder(app, order.id, admin)
    await waitForRefunds(app)

    expect(await findEvents(app)).toEqual([placed(order)])
  })

  test('keeps neither a failed refund nor its event when not saved', async () => {
    const order = await placePaidOrder(app, stripe, size)
    stripe.nextRefundStatus = 'pending'
    await refundOrder(app, order.id, admin)
    await waitForRefunds(app)
    const [made] = stripe.created
    Object.assign(made ?? {}, { status: 'failed' })
    failAfterNotification(app)

    expect(await notify(app, 'refund.failed', made ?? {})).toBe(500)

    expect(await findPaymentState(app, order)).toEqual(
      paymentStateOf('CANCELLED', 'REFUNDING'),
    )
    expect(await findEvents(app)).toEqual([placed(order)])
  })
})
