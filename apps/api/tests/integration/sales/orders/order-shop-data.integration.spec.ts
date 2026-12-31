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
import { refusal } from '@tests/support/utils/answers.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { addToCart, findSizeId } from '@tests/support/utils/cart.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import {
  ADDRESS,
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
  CENTRAL_SHOP_ID,
  GARDEN_SHOP_ID,
} from '@tests/support/utils/shop.constants'
import { restoreShopData, runSql } from '@tests/support/utils/shop.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const REQUEST_ID = '22222222-2222-4222-8222-222222222222'

const UNKNOWN_SHOP_ID = '00000000-0000-4000-8000-000000000000'

const COURIER_TOTAL = FULL_PRICE + 1000

function pickup(changes: object = {}) {
  return { ...PICKUP_ORDER, expectedTotal: FULL_PRICE, ...changes }
}

function courier(expectedTotal: number) {
  return { ...COURIER_ORDER, expectedTotal }
}

describe('orders and the data of the shop', () => {
  let app: INestApplication
  let full: string

  beforeAll(async () => {
    app = await createAppOnEmptyDatabase()

    await createOrderProducts(app)

    full = await findSizeId(app, 'Green', 40)
  })

  beforeEach(async () => {
    acceptCaptcha()
    acceptEveryCall()

    await removeSalesData(app)
    await runSql(app, 'update product_sizes set stock = 5')
  })

  afterEach(async () => {
    jest.restoreAllMocks()

    await restoreShopData(app)
  })

  afterAll(() => app.close())

  async function createCart(): Promise<string> {
    const { cookie } = await addToCart(app, full, 1)

    return cookie
  }

  function order(cookie: string, input: object) {
    return sendOrder(app, input, cookie)
  }

  function closeShop(id: string): Promise<void> {
    return runSql(
      app,
      'update pickup_shops set closed_at = now() where id = $1',
      [id],
    )
  }

  function changeCourierPrice(price: number): Promise<void> {
    return runSql(app, 'update shop_settings set courier_price = $1', [price])
  }

  test('counts a new order by the new price and keeps the old one', async () => {
    const first = await order(await createCart(), courier(COURIER_TOTAL))

    await changeCourierPrice(1500)

    const second = await order(await createCart(), courier(FULL_PRICE + 1500))

    expect(first.body).toMatchObject({
      data: { createOrder: { deliveryPrice: 1000 } },
    })
    expect(second.body).toMatchObject({
      data: { createOrder: { deliveryPrice: 1500, total: FULL_PRICE + 1500 } },
    })
    expect(
      await selectRows(
        app,
        'select delivery_price from orders order by number',
      ),
    ).toEqual([{ delivery_price: 1000 }, { delivery_price: 1500 }])
  })

  test('refuses a sum of the price that changed during a checkout', async () => {
    const cookie = await createCart()

    await changeCourierPrice(1500)

    const reply = await order(cookie, courier(COURIER_TOTAL))

    expect(reply.body).toMatchObject(
      refusal('VALIDATION_FAILED', { expectedTotal: 'CHANGED' }),
    )
  })

  test('refuses a shop that closed during a checkout', async () => {
    const cookie = await createCart()

    await closeShop(CENTRAL_SHOP_ID)

    const reply = await order(cookie, pickup())

    expect(reply.body).toMatchObject(
      refusal('VALIDATION_FAILED', { shopId: 'INVALID' }),
    )
  })

  test('answers a repeat with the order of a shop that closed since', async () => {
    const cookie = await createCart()
    const first = await order(cookie, pickup({ requestId: REQUEST_ID }))

    await closeShop(CENTRAL_SHOP_ID)

    const second = await order(cookie, pickup({ requestId: REQUEST_ID }))

    expect(second.body).toMatchObject({
      data: { createOrder: { shop: { name: 'Swoosh Central' } } },
    })
    expect(second.body).not.toHaveProperty('errors')
    expect(first.body).not.toHaveProperty('errors')
  })

  test('saves the shop of the order and keeps its name of that time', async () => {
    await order(await createCart(), pickup({ shopId: GARDEN_SHOP_ID }))

    await runSql(
      app,
      "update pickup_shops set name = 'Swoosh Park' where id = $1",
      [GARDEN_SHOP_ID],
    )

    expect(
      await selectRows(app, 'select shop_id, shop_name from orders'),
    ).toEqual([{ shop_id: GARDEN_SHOP_ID, shop_name: 'Swoosh Garden' }])
  })

  test.each([
    ['an unknown shop', { shopId: UNKNOWN_SHOP_ID }, { shopId: 'INVALID' }],
    ['an old id of a shop', { shopId: 'central' }, { shopId: 'INVALID' }],
    [
      'an unknown shop and an address',
      { shopId: UNKNOWN_SHOP_ID, address: ADDRESS },
      { shopId: 'INVALID', address: 'INVALID' },
    ],
  ])('refuses %s', async (_, changes, fields) => {
    const reply = await order(await createCart(), pickup(changes))

    expect(reply.body).toMatchObject(refusal('VALIDATION_FAILED', fields))
  })
})
