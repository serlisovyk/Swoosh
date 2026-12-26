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
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { addToCart, findSizeId } from '@tests/support/utils/cart.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import {
  COURIER_ORDER,
  FULL_PRICE,
  PICKUP_ORDER,
} from '@tests/support/utils/orders.constants'
import {
  createOrderProducts,
  removeSalesData,
  selectRows,
  sendOrder,
} from '@tests/support/utils/orders.utils'
import {
  failAfterMessage,
  readQueuedMessages,
} from '@tests/support/utils/telegram.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const PICKUP = { ...PICKUP_ORDER, expectedTotal: FULL_PRICE }

const PICKUP_MESSAGE =
  '🛒 New order #NUMBER\nTotal: $100.01\nDelivery: Store pickup'

const ACCOUNT_ORDER = {
  ...COURIER_ORDER,
  password: 'secret123',
  expectedTotal: FULL_PRICE + 1000,
}

describe('the message about a new order', () => {
  let app: INestApplication
  let size: string

  beforeAll(async () => {
    app = await createAppOnEmptyDatabase()

    await createOrderProducts(app)

    size = await findSizeId(app, 'Green', 40)
  })

  beforeEach(async () => {
    acceptCaptcha()
    acceptEveryCall()

    await removeSalesData(app)
    await app
      .get(DatabaseService)
      .db.$client.query('update product_sizes set stock = 5')
  })

  afterEach(() => void jest.restoreAllMocks())

  afterAll(() => app.close())

  async function placeOrder(input: object, times = 1): Promise<void> {
    const { cookie } = await addToCart(app, size, 1)

    for (let time = 0; time < times; time += 1) {
      await sendOrder(app, input, cookie)
    }
  }

  function findOrders(): Promise<unknown[]> {
    return selectRows(app, 'select number from orders')
  }

  async function expectedMessage(message: string): Promise<string> {
    const { rows } = await app
      .get(DatabaseService)
      .db.$client.query<{ number: number }>('select number from orders')

    return message.replace('NUMBER', String(rows[0]?.number))
  }

  test('has the number, the sum and the delivery', async () => {
    await placeOrder(PICKUP)

    expect(await readQueuedMessages(app)).toEqual([
      await expectedMessage(PICKUP_MESSAGE),
    ])
  })

  test('is one for an order that opens an account', async () => {
    await placeOrder(ACCOUNT_ORDER)

    expect(await readQueuedMessages(app)).toEqual([
      await expectedMessage(
        '🛒 New order #NUMBER\nTotal: $110.01\nDelivery: Courier\nAccount created with the order',
      ),
    ])
  })

  test('is not repeated by the same request again', async () => {
    await placeOrder({ ...PICKUP, requestId: randomUUID() }, 2)

    expect(await findOrders()).toHaveLength(1)
    expect(await readQueuedMessages(app)).toHaveLength(1)
  })

  test('is not left by an order that is not saved', async () => {
    failAfterMessage(app)

    await placeOrder(PICKUP)

    expect(await findOrders()).toEqual([])
    expect(await readQueuedMessages(app)).toEqual([])
  })
})
