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
import { askAs, registerCustomer } from '@tests/support/utils/account.utils'
import { refusal } from '@tests/support/utils/answers.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { findSizeId } from '@tests/support/utils/cart.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import {
  ADDRESS,
  COURIER_ORDER,
  MY_ORDER,
  MY_ORDER_HOURS,
  MY_ORDERS,
  ORDER_BY_TOKEN,
  PICKUP_ORDER,
  REDUCED_PRICE,
  UNKNOWN_ORDER_ID,
} from '@tests/support/utils/orders.constants'
import {
  confirmEmail,
  createOrderProducts,
  findToken,
  placeOrder,
  removeSalesData,
} from '@tests/support/utils/orders.utils'
import { CENTRAL_SHOP_ID } from '@tests/support/utils/shop.constants'
import { restoreShopData } from '@tests/support/utils/shop.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const EMAIL = PICKUP_ORDER.email

const OTHER_EMAIL = 'other@example.com'

const PASSWORD = 'secret123'

const PAGE = { page: 1, pageSize: 20 }

function found(...ids: string[]): object {
  return {
    data: {
      myOrders: {
        total: ids.length,
        items: ids.map((id) => ({ id })),
      },
    },
  }
}

describe('order history', () => {
  let app: INestApplication
  let database: DatabaseService
  let size: string

  beforeAll(async () => {
    app = await createAppOnEmptyDatabase()
    database = app.get(DatabaseService)

    await createOrderProducts(app)

    size = await findSizeId(app, 'White', 42.5)
  })

  beforeEach(async () => {
    acceptCaptcha()
    acceptEveryCall()

    await removeSalesData(app)
    await query('update product_sizes set stock = 50')
    await query(`update products set price = ${REDUCED_PRICE},
      slug = 'air-max', is_withdrawn = false where name = 'Air Max'`)
  })

  afterEach(() => void jest.restoreAllMocks())

  afterAll(() => app.close())

  async function query(text: string): Promise<void> {
    await database.db.$client.query(text)
  }

  function signUp(email = EMAIL): Promise<string> {
    return registerCustomer(app, email, PASSWORD)
  }

  function order(changes: object = {}, cookie = ''): Promise<string> {
    const input = {
      ...PICKUP_ORDER,
      expectedTotal: REDUCED_PRICE,
      ...changes,
    }

    return placeOrder(app, size, input, cookie)
  }

  function askOrders(cookie: string, input: object = PAGE): Promise<unknown> {
    return askAs(app, cookie, MY_ORDERS, { input })
  }

  function askOrder(cookie: string, id: string): Promise<unknown> {
    return askAs(app, cookie, MY_ORDER, { id })
  }

  function askByToken(token: string, cookie = ''): Promise<unknown> {
    return askAs(app, cookie, ORDER_BY_TOKEN, { input: { token } })
  }

  describe('myOrders', () => {
    test('is empty for a new account', async () => {
      const cookie = await signUp()

      expect(await askOrders(cookie)).toEqual(found())
    })

    test('lists the orders made while signed in, the newest first', async () => {
      const cookie = await signUp()
      const first = await order({ email: OTHER_EMAIL }, cookie)
      const second = await order({}, cookie)

      expect(await askOrders(cookie)).toMatchObject(found(second, first))
    })

    test('gives one page', async () => {
      const cookie = await signUp()
      const first = await order({}, cookie)
      await order({}, cookie)

      const body = await askOrders(cookie, { page: 2, pageSize: 1 })

      expect(body).toMatchObject({
        data: { myOrders: { total: 2, items: [{ id: first }] } },
      })
    })

    test('hides guest orders until the email is confirmed', async () => {
      await order()
      const cookie = await signUp()
      await order()

      expect(await askOrders(cookie)).toEqual(found())
    })

    test('shows guest orders made before and after the confirmation', async () => {
      const before = await order()
      const cookie = await signUp()
      await confirmEmail(app, EMAIL)
      const after = await order()

      expect(await askOrders(cookie)).toMatchObject(found(after, before))
    })

    test('keeps the order of another account, whatever its email', async () => {
      const stranger = await signUp(OTHER_EMAIL)
      const theirs = await order({ email: EMAIL }, stranger)
      const cookie = await signUp()
      await confirmEmail(app, EMAIL)

      expect(await askOrders(cookie)).toEqual(found())
      expect(await askOrders(stranger)).toMatchObject(found(theirs))
    })

    test('keeps guest orders of another email away', async () => {
      await order({ email: OTHER_EMAIL })
      const cookie = await signUp()
      await confirmEmail(app, EMAIL)

      expect(await askOrders(cookie)).toEqual(found())
    })

    test('refuses a guest', async () => {
      expect(await askOrders('')).toMatchObject(refusal('UNAUTHORIZED'))
    })
  })

  describe('myOrder', () => {
    test('gives the hours of the shop of a pickup while it is open', async () => {
      const cookie = await signUp()
      const id = await order({}, cookie)

      const askHours = () => askAs(app, cookie, MY_ORDER_HOURS, { id })

      expect(await askHours()).toEqual({
        data: {
          myOrder: { shop: { openingHours: 'Daily from 10 AM to 10 PM' } },
        },
      })

      await query(`update pickup_shops set name = 'Swoosh Park',
        opening_hours = 'Daily from 9 AM to 8 PM' where id = '${CENTRAL_SHOP_ID}'`)

      expect(await askHours()).toEqual({
        data: {
          myOrder: { shop: { openingHours: 'Daily from 9 AM to 8 PM' } },
        },
      })

      await query(`update pickup_shops set closed_at = now()
        where id = '${CENTRAL_SHOP_ID}'`)

      expect(await askHours()).toEqual({
        data: { myOrder: { shop: { openingHours: null } } },
      })

      await restoreShopData(app)
    })

    test('shows the whole order with contacts and address', async () => {
      const cookie = await signUp()
      const id = await placeOrder(
        app,
        size,
        { ...COURIER_ORDER, comment: 'Call first', expectedTotal: 10_000 },
        cookie,
      )

      expect(await askOrder(cookie, id)).toMatchObject({
        data: {
          myOrder: {
            id,
            firstName: 'Jane',
            lastName: 'Doe',
            email: EMAIL,
            phone: COURIER_ORDER.phone,
            comment: 'Call first',
            address: { ...ADDRESS, company: null },
            shop: null,
            items: [{ name: 'Air Max', productSlug: 'air-max', quantity: 1 }],
          },
        },
      })
    })

    test('has no address for a pickup', async () => {
      const cookie = await signUp()
      const id = await order({}, cookie)

      expect(await askOrder(cookie, id)).toMatchObject({
        data: { myOrder: { address: null, comment: null } },
      })
    })

    test('opens a guest order after the confirmation', async () => {
      const id = await order()
      const cookie = await signUp()
      await confirmEmail(app, EMAIL)

      expect(await askOrder(cookie, id)).toMatchObject({
        data: { myOrder: { id } },
      })
    })

    test.each([
      ['the order of another account', true],
      ['a guest order with an unconfirmed email', false],
    ])('answers %s as one that does not exist', async (_name, isSigned) => {
      const owner = isSigned ? await signUp(OTHER_EMAIL) : ''
      const id = await order({}, owner)
      const cookie = await signUp()

      const body = await askOrder(cookie, id)

      expect(body).toMatchObject(refusal('NOT_FOUND'))
      expect(body).toEqual(await askOrder(cookie, UNKNOWN_ORDER_ID))
    })

    test('gives the current address of the product, not the bought one', async () => {
      const cookie = await signUp()
      const id = await order({}, cookie)

      await query("update products set slug = 'air-new' where name = 'Air Max'")

      expect(await askOrder(cookie, id)).toMatchObject({
        data: {
          myOrder: { items: [{ slug: 'air-max', productSlug: 'air-new' }] },
        },
      })
    })

    test('gives no address of a withdrawn product and the old price', async () => {
      const cookie = await signUp()
      const id = await order({}, cookie)

      await query(`update products set is_withdrawn = true, price = 1
        where name = 'Air Max'`)

      expect(await askOrder(cookie, id)).toMatchObject({
        data: {
          myOrder: { items: [{ productSlug: null, price: REDUCED_PRICE }] },
        },
      })
    })

    test('refuses a guest', async () => {
      const body = await askOrder('', UNKNOWN_ORDER_ID)

      expect(body).toMatchObject(refusal('UNAUTHORIZED'))
    })
  })

  describe('orderByToken', () => {
    test('opens a guest order for anyone who has the token', async () => {
      const id = await order()
      const token = await findToken(app, id)
      const stranger = await signUp(OTHER_EMAIL)

      const expected = { data: { orderByToken: { id, email: EMAIL } } }

      expect(await askByToken(token)).toMatchObject(expected)
      expect(await askByToken(token, stranger)).toMatchObject(expected)
    })

    test.each(['another-token', '10001', UNKNOWN_ORDER_ID])(
      'finds nothing by %s',
      async (token) => {
        await order()

        expect(await askByToken(token)).toMatchObject(refusal('NOT_FOUND'))
      },
    )

    test.each(['', 'a'.repeat(65)])('refuses the token "%s"', async (token) => {
      const body = await askByToken(token)

      expect(body).toMatchObject(
        refusal('VALIDATION_FAILED', { token: expect.any(String) }),
      )
    })

    test('allows 20 calls a minute', async () => {
      jest.restoreAllMocks()

      for (let attempt = 0; attempt < 20; attempt += 1) await askByToken('a')

      expect(await askByToken('a')).toMatchObject({
        errors: [{ extensions: { code: 'TOO_MANY_REQUESTS' } }],
      })
    })
  })
})
