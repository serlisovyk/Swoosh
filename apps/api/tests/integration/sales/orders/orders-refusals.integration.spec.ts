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
import { ONLINE_PAYMENT_MAX } from '@swoosh/shared'
import { DatabaseService } from '@/common/database'
import { refusal } from '@tests/support/utils/answers.utils'
import { postQuery } from '@tests/support/utils/app.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import {
  addToCart,
  findSizeId,
  setStock,
} from '@tests/support/utils/cart.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import {
  ADDRESS,
  COURIER_ORDER,
  CREATE_ORDER,
  FULL_PRICE,
  ITEMS_TOTAL,
  PICKUP_ORDER,
  REDUCED_PRICE,
} from '@tests/support/utils/orders.constants'
import {
  createOrderProducts,
  fillOrderCart,
  findOrderStock,
  insertPromoCode,
  removeSalesData,
  selectRows,
  sendOrder,
} from '@tests/support/utils/orders.utils'
import { applyCode } from '@tests/support/utils/promo-codes.utils'
import { CENTRAL_SHOP_ID } from '@tests/support/utils/shop.constants'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

function invalid(fields: object): object {
  return refusal('VALIDATION_FAILED', fields)
}

describe('createOrder', () => {
  let app: INestApplication
  let database: DatabaseService
  let reduced: string
  let full: string

  beforeAll(async () => {
    app = await createAppOnEmptyDatabase()
    database = app.get(DatabaseService)

    await createOrderProducts(app)

    reduced = await findSizeId(app, 'White', 42.5)
    full = await findSizeId(app, 'Green', 40)
  })

  beforeEach(async () => {
    acceptCaptcha()
    acceptEveryCall()

    await removeSalesData(app)
    await query('update product_sizes set stock = 5')
    await query(`update products set price = ${REDUCED_PRICE},
      name = 'Air Max', is_withdrawn = false where slug = 'air-max'`)
    await setFullPrice(FULL_PRICE)
  })

  afterEach(() => void jest.restoreAllMocks())

  afterAll(() => app.close())

  function fillCart(cookie = ''): Promise<string> {
    return fillOrderCart(app, reduced, full, cookie)
  }

  function query(text: string): Promise<unknown> {
    return database.db.$client.query(text)
  }

  test.each([
    ['a changed price', `update products set price = 8000`],
    ['a code switched off', 'update promo_codes set is_active = false'],
  ])('asks to confirm the total after %s', async (_, change) => {
    await insertPromoCode(app, { percent: 10 })

    const cookie = await fillCart()

    await applyCode(app, 'sale', cookie)

    const total = ITEMS_TOTAL - Math.round(FULL_PRICE / 10)

    await query(change)

    const reply = await sendOrder(
      app,
      { ...PICKUP_ORDER, expectedTotal: total },
      cookie,
    )

    expect(reply.body).toMatchObject(invalid({ expectedTotal: 'CHANGED' }))

    await expectNothingDone()
  })

  test('asks to confirm the total with the price of the courier', async () => {
    const { cookie } = await addToCart(app, full, 1)

    const reply = await sendOrder(
      app,
      { ...COURIER_ORDER, expectedTotal: FULL_PRICE },
      cookie,
    )

    expect(reply.body).toMatchObject(invalid({ expectedTotal: 'CHANGED' }))
  })

  function setFullPrice(price: number): Promise<unknown> {
    return query(`update products set price = ${price} where slug = 'forum'`)
  }

  test('refuses an online payment above the limit', async () => {
    const total = ONLINE_PAYMENT_MAX + 1

    await insertPromoCode(app, {})
    await setFullPrice(total)

    const { cookie } = await addToCart(app, full, 1)

    const reply = await sendOrder(
      app,
      { ...PICKUP_ORDER, paymentMethod: 'ONLINE', expectedTotal: total },
      cookie,
    )

    expect(reply.body).toMatchObject(invalid({ paymentMethod: 'INVALID' }))

    await expectNothingDone()
  })

  test('takes an online payment that a promo code brings to the limit', async () => {
    await insertPromoCode(app, { percent: 50 })
    await setFullPrice(2 * ONLINE_PAYMENT_MAX)

    const { cookie } = await addToCart(app, full, 1)

    await applyCode(app, 'sale', cookie)

    const reply = await sendOrder(
      app,
      {
        ...PICKUP_ORDER,
        paymentMethod: 'ONLINE',
        expectedTotal: ONLINE_PAYMENT_MAX,
      },
      cookie,
    )

    expect(reply.body).toMatchObject({
      data: { createOrder: { total: ONLINE_PAYMENT_MAX } },
    })
  })

  test('tells of a changed total before the limit', async () => {
    await setFullPrice(ONLINE_PAYMENT_MAX + 1)

    const { cookie } = await addToCart(app, full, 1)

    const reply = await sendOrder(
      app,
      { ...PICKUP_ORDER, paymentMethod: 'ONLINE', expectedTotal: FULL_PRICE },
      cookie,
    )

    expect(reply.body).toMatchObject(invalid({ expectedTotal: 'CHANGED' }))
  })

  test.each([
    ['ONLINE', ONLINE_PAYMENT_MAX],
    ['CARD_ON_RECEIPT', ONLINE_PAYMENT_MAX + 1],
    ['CASH', ONLINE_PAYMENT_MAX + 1],
  ])('takes an order paid %s of %d cents', async (paymentMethod, total) => {
    await setFullPrice(total)

    const { cookie } = await addToCart(app, full, 1)

    const reply = await sendOrder(
      app,
      { ...PICKUP_ORDER, paymentMethod, expectedTotal: total },
      cookie,
    )

    expect(reply.body).toMatchObject({
      data: { createOrder: { paymentMethod, total } },
    })
  })

  test.each([
    ['no cart', async () => ''],
    ['an empty cart', async () => emptyCart()],
  ])('refuses %s', async (_, open) => {
    const cookie = await open()

    const reply = await sendOrder(
      app,
      { ...PICKUP_ORDER, expectedTotal: 0 },
      cookie,
    )

    expect(reply.body).toMatchObject(invalid({ cart: 'REQUIRED' }))
  })

  async function emptyCart(): Promise<string> {
    const { cookie } = await addToCart(app, full, 1)

    await query('delete from cart_items')

    return cookie
  }

  test.each([
    ['sold out', () => setStock(app, full, 0)],
    ['short of stock', () => setStock(app, reduced, 1)],
    ['withdrawn', () => query('update products set is_withdrawn = true')],
  ])('refuses a line that is %s', async (_, change) => {
    await insertPromoCode(app, {})

    const cookie = await fillCart()

    await applyCode(app, 'sale', cookie)
    await change()

    const reply = await sendOrder(
      app,
      { ...PICKUP_ORDER, expectedTotal: ITEMS_TOTAL },
      cookie,
    )

    expect(reply.body).toMatchObject(invalid({ cart: 'UNAVAILABLE' }))
    expect(await selectRows(app, 'select id from orders')).toEqual([])
    expect(await selectRows(app, 'select id from carts')).toHaveLength(1)
    expect(await selectRows(app, 'select uses from promo_codes')).toEqual([
      { uses: 0 },
    ])
  })

  async function expectNothingDone(): Promise<void> {
    expect(await selectRows(app, 'select id from orders')).toEqual([])
    expect(await selectRows(app, 'select id from carts')).toHaveLength(1)
    expect(await findOrderStock(app, reduced, full)).toEqual([
      { stock: 5 },
      { stock: 5 },
    ])
    expect(await selectRows(app, 'select uses from promo_codes')).toEqual([
      { uses: 0 },
    ])
  }

  test.each([
    ['no shop', PICKUP_ORDER, { shopId: null }, { shopId: 'REQUIRED' }],
    ['an unknown shop', PICKUP_ORDER, { shopId: 'x' }, { shopId: 'INVALID' }],
    [
      'an address with pickup',
      PICKUP_ORDER,
      { address: ADDRESS },
      { address: 'INVALID' },
    ],
    ['no address', COURIER_ORDER, { address: null }, { address: 'REQUIRED' }],
    [
      'a shop with a courier',
      COURIER_ORDER,
      { shopId: CENTRAL_SHOP_ID },
      { shopId: 'INVALID' },
    ],
    [
      'an empty region and postal code',
      COURIER_ORDER,
      { address: { ...ADDRESS, region: ' ', postalCode: '' } },
      { 'address.region': 'REQUIRED', 'address.postalCode': 'REQUIRED' },
    ],
    [
      'a long name',
      PICKUP_ORDER,
      { firstName: 'a'.repeat(50) },
      { firstName: 'TOO_LONG' },
    ],
    [
      'a link in a name',
      PICKUP_ORDER,
      { lastName: 'http://evil.example' },
      { lastName: 'INVALID' },
    ],
    [
      'a wrong email and phone',
      PICKUP_ORDER,
      { email: 'jane', phone: '+1 202' },
      { email: 'INVALID', phone: 'INVALID' },
    ],
    [
      'a long comment',
      PICKUP_ORDER,
      { comment: 'a'.repeat(1001) },
      { comment: 'TOO_LONG' },
    ],
    [
      'a wrong request id',
      PICKUP_ORDER,
      { requestId: '1' },
      { requestId: 'INVALID' },
    ],
  ])('refuses %s', async (_, base, changes, fields) => {
    const reply = await sendOrder(app, {
      ...base,
      expectedTotal: 0,
      ...changes,
    })

    expect(reply.body).toMatchObject(invalid(fields))
  })

  test('refuses a call without the captcha', async () => {
    const input = {
      ...PICKUP_ORDER,
      requestId: '11111111-1111-4111-8111-111111111111',
      expectedTotal: 0,
    }

    const response = await postQuery(app, CREATE_ORDER, { input })

    expect(await response.json()).toMatchObject(refusal('CAPTCHA_FAILED'))
  })

  test('takes 5 calls in 5 minutes', async () => {
    jest.restoreAllMocks()
    acceptCaptcha()

    for (let call = 0; call < 5; call += 1) {
      await sendOrder(app, { ...PICKUP_ORDER, expectedTotal: 0 })
    }

    const reply = await sendOrder(app, { ...PICKUP_ORDER, expectedTotal: 0 })

    expect(reply.body).toMatchObject(refusal('TOO_MANY_REQUESTS'))
  })
})
