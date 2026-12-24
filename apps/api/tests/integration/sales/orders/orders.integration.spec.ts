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
import { createTestApp, postQuery } from '@tests/support/utils/app.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import {
  addToCart,
  askCart,
  findSizeId,
  refusal,
  setStock,
} from '@tests/support/utils/cart.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'
import { createJobsApp } from '@tests/support/utils/jobs.utils'
import {
  ADDRESS,
  COURIER_ORDER,
  CREATE_ORDER,
  FULL_PRICE,
  PICKUP_ORDER,
  REDUCED_OLD_PRICE,
  REDUCED_PRICE,
} from '@tests/support/utils/orders.constants'
import {
  createOrderProducts,
  insertPromoCode,
  selectRows,
  sendOrder,
} from '@tests/support/utils/orders.utils'
import { APPLY_PROMO_CODE } from '@tests/support/utils/promo-codes.constants'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const REDUCED_LINE = {
  name: 'Air Max',
  slug: 'air-max',
  color: 'White',
  size: 42.5,
  price: REDUCED_PRICE,
  oldPrice: REDUCED_OLD_PRICE,
  quantity: 2,
  sum: 2 * REDUCED_PRICE,
}

const FULL_LINE = {
  name: 'Forum',
  slug: 'forum',
  color: 'Green',
  size: 40,
  price: FULL_PRICE,
  oldPrice: null,
  quantity: 1,
  sum: FULL_PRICE,
}

const CENTRAL_SHOP = {
  name: 'Swoosh Central',
  address: '12 Central Street',
}

function ordered(fields: object): object {
  return { data: { createOrder: fields } }
}

function invalid(fields: object): object {
  return refusal('VALIDATION_FAILED', fields)
}

describe('createOrder', () => {
  let app: INestApplication
  let database: DatabaseService
  let reduced: string
  let full: string

  beforeAll(async () => {
    const emptyApp = await createJobsApp()

    await resetDatabase(emptyApp.get(DatabaseService))

    await emptyApp.close()

    app = await createTestApp()
    database = app.get(DatabaseService)

    await createOrderProducts(app)

    reduced = await findSizeId(app, 'White', 42.5)
    full = await findSizeId(app, 'Green', 40)
  })

  beforeEach(async () => {
    acceptCaptcha()
    acceptEveryCall()

    await query('delete from orders')
    await query('delete from carts')
    await query('delete from promo_codes')
    await query('delete from pgboss.job')
    await query("delete from users where email <> 'admin@example.com'")
    await query('update product_sizes set stock = 5')
    await query(`update products set price = ${REDUCED_PRICE},
      name = 'Air Max', is_withdrawn = false where slug = 'air-max'`)
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  afterAll(async () => {
    await app.close()
  })

  function query(text: string): Promise<unknown> {
    return database.db.$client.query(text)
  }

  async function fillCart(cookie = ''): Promise<string> {
    const first = await addToCart(app, reduced, 2, cookie)

    await addToCart(app, full, 1, first.cookie || cookie)

    return first.cookie || cookie
  }

  async function readStock(): Promise<unknown[]> {
    return selectRows(
      app,
      `select stock from product_sizes
       where id in ('${reduced}', '${full}') order by stock`,
    )
  }

  const SUBTOTAL = 2 * REDUCED_OLD_PRICE + FULL_PRICE
  const DISCOUNT = 2 * (REDUCED_OLD_PRICE - REDUCED_PRICE)
  const ITEMS_TOTAL = SUBTOTAL - DISCOUNT

  test('orders the cart of a guest for pickup', async () => {
    const cookie = await fillCart()

    const reply = await sendOrder(
      app,
      { ...PICKUP_ORDER, expectedTotal: ITEMS_TOTAL },
      cookie,
    )

    expect(reply.body).toMatchObject(
      ordered({
        number: expect.any(Number),
        createdAt: expect.any(String),
        status: 'PROCESSING',
        paymentMethod: 'CASH',
        deliveryMethod: 'PICKUP',
        shop: CENTRAL_SHOP,
        items: [REDUCED_LINE, FULL_LINE],
        subtotal: SUBTOTAL,
        discount: DISCOUNT,
        promoCode: null,
        promoDiscount: 0,
        deliveryPrice: 0,
        total: ITEMS_TOTAL,
      }),
    )
    expect(reply.setCookie).toBe('')
    expect(await readStock()).toEqual([{ stock: 3 }, { stock: 4 }])
    expect(await selectRows(app, 'select id from carts')).toEqual([])
    expect(await selectRows(app, 'select user_id from orders')).toEqual([
      { user_id: null },
    ])
  })

  test('orders the cart of a user for a courier', async () => {
    const user = await registerCustomer(app, 'john@example.com', 'secret123')

    await fillCart(user)

    const reply = await sendOrder(
      app,
      { ...COURIER_ORDER, expectedTotal: ITEMS_TOTAL },
      user,
    )

    expect(reply.body).toMatchObject(
      ordered({
        paymentMethod: 'ONLINE',
        paymentStatus: 'UNPAID',
        deliveryMethod: 'COURIER',
        shop: null,
        deliveryPrice: 0,
        total: ITEMS_TOTAL,
      }),
    )
    expect(
      await selectRows(
        app,
        'select users.email from orders join users on users.id = user_id',
      ),
    ).toEqual([{ email: 'john@example.com' }])
    expect(
      await selectRows(
        app,
        'select company, region, city, street, postal_code, house from orders',
      ),
    ).toEqual([
      {
        company: null,
        region: ADDRESS.region,
        city: ADDRESS.city,
        street: ADDRESS.street,
        postal_code: ADDRESS.postalCode,
        house: ADDRESS.house,
      },
    ])
  })

  test('adds the guest cart of a signed in user to the order', async () => {
    const guest = await addToCart(app, full, 1)
    const user = await registerCustomer(app, 'john@example.com', 'secret123')

    await addToCart(app, reduced, 2, user)

    const reply = await sendOrder(
      app,
      { ...PICKUP_ORDER, expectedTotal: ITEMS_TOTAL },
      `${user}; ${guest.cookie}`,
    )

    expect(reply.body).toMatchObject(ordered({ total: ITEMS_TOTAL }))
  })

  test('charges a courier below the free sum', async () => {
    const { cookie } = await addToCart(app, full, 1)

    const reply = await sendOrder(
      app,
      { ...COURIER_ORDER, expectedTotal: FULL_PRICE + 1000 },
      cookie,
    )

    expect(reply.body).toMatchObject(
      ordered({ deliveryPrice: 1000, total: FULL_PRICE + 1000 }),
    )
  })

  test('spends a promo code and counts the courier after it', async () => {
    await insertPromoCode(app, { percent: 50 })

    const cookie = await fillCart()

    await askCart(app, APPLY_PROMO_CODE, { input: { code: 'sale' } }, cookie)

    const promoDiscount = Math.round(FULL_PRICE / 2)
    const total = ITEMS_TOTAL - promoDiscount + 0

    const reply = await sendOrder(
      app,
      { ...COURIER_ORDER, expectedTotal: total },
      cookie,
    )

    expect(reply.body).toMatchObject(
      ordered({ promoCode: 'SALE', promoDiscount, total }),
    )
    expect(await selectRows(app, 'select uses from promo_codes')).toEqual([
      { uses: 1 },
    ])
    expect(
      await selectRows(
        app,
        `select code from orders
        join promo_codes on promo_codes.id = orders.promo_code_id`,
      ),
    ).toEqual([{ code: 'SALE' }])
  })

  test('charges the courier when a promo code takes the sum below it', async () => {
    await insertPromoCode(app, { percent: 100 })

    const { cookie } = await addToCart(app, full, 2)

    await askCart(app, APPLY_PROMO_CODE, { input: { code: 'sale' } }, cookie)

    const reply = await sendOrder(
      app,
      { ...COURIER_ORDER, expectedTotal: 1000 },
      cookie,
    )

    expect(reply.body).toMatchObject(
      ordered({ promoDiscount: 2 * FULL_PRICE, deliveryPrice: 1000 }),
    )
  })

  test('takes a total of 0 with online payment', async () => {
    await insertPromoCode(app, { percent: 100 })

    const { cookie } = await addToCart(app, full, 1)

    await askCart(app, APPLY_PROMO_CODE, { input: { code: 'sale' } }, cookie)

    const reply = await sendOrder(
      app,
      { ...PICKUP_ORDER, paymentMethod: 'ONLINE', expectedTotal: 0 },
      cookie,
    )

    expect(reply.body).toMatchObject(
      ordered({ paymentMethod: 'ONLINE', paymentStatus: null, total: 0 }),
    )
  })

  test('does not spend a code that does not fit', async () => {
    await insertPromoCode(app, { percent: 50 })

    const { cookie } = await addToCart(app, full, 1)

    await askCart(app, APPLY_PROMO_CODE, { input: { code: 'sale' } }, cookie)
    await query('update promo_codes set is_active = false')

    const reply = await sendOrder(
      app,
      { ...PICKUP_ORDER, expectedTotal: FULL_PRICE },
      cookie,
    )

    expect(reply.body).toMatchObject(
      ordered({ promoCode: null, promoDiscount: 0, total: FULL_PRICE }),
    )
    expect(await selectRows(app, 'select uses from promo_codes')).toEqual([
      { uses: 0 },
    ])
  })

  test('keeps its own copies after an edit of the product', async () => {
    const cookie = await fillCart()
    const first = { ...PICKUP_ORDER, expectedTotal: ITEMS_TOTAL }
    const requestId = '11111111-1111-4111-8111-111111111111'

    await sendOrder(app, { ...first, requestId }, cookie)
    await query(`update products set price = 100, name = 'Renamed'
      where slug = 'air-max'`)

    const reply = await sendOrder(app, { ...first, requestId }, cookie)

    expect(reply.body).toMatchObject(
      ordered({ items: [REDUCED_LINE, FULL_LINE], total: ITEMS_TOTAL }),
    )
  })

  test.each([
    ['a changed price', `update products set price = 8000`],
    ['a code switched off', 'update promo_codes set is_active = false'],
  ])('asks to confirm the total after %s', async (_, change) => {
    await insertPromoCode(app, { percent: 10 })

    const cookie = await fillCart()

    await askCart(app, APPLY_PROMO_CODE, { input: { code: 'sale' } }, cookie)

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

    await askCart(app, APPLY_PROMO_CODE, { input: { code: 'sale' } }, cookie)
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
    expect(await readStock()).toEqual([{ stock: 5 }, { stock: 5 }])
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
      { shopId: 'central' },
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

  test('has no field for contacts, the address or the link token', async () => {
    const response = await postQuery(
      app,
      '{ __type(name: "Order") { fields { name } } }',
    )

    const names = [
      'createdAt',
      'deliveryMethod',
      'deliveryPrice',
      'discount',
      'id',
      'items',
      'number',
      'paymentMethod',
      'paymentStatus',
      'promoCode',
      'promoDiscount',
      'shop',
      'status',
      'subtotal',
      'total',
    ]

    expect(await response.json()).toEqual({
      data: { __type: { fields: names.map((name) => ({ name })) } },
    })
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
