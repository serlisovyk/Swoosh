import { createHash, randomUUID } from 'node:crypto'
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
import { createTestApp } from '@tests/support/utils/app.utils'
import {
  ADD_TO_CART,
  CART,
  EMPTY_CART,
} from '@tests/support/utils/cart.constants'
import {
  addToCart,
  askCart,
  createCartProduct,
  findSizeId,
  refusal,
  setStock,
} from '@tests/support/utils/cart.utils'
import {
  resetDatabase,
  waitForLockWaits,
} from '@tests/support/utils/database.utils'
import { UNKNOWN_ID } from '@tests/support/utils/products.constants'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const MONTH_SECONDS = 2_592_000

const COOKIE_PATTERN = new RegExp(
  `^swoosh_cart=[\\w-]{43}; Max-Age=${MONTH_SECONDS}; Path=/; HttpOnly; SameSite=Lax$`,
)

function cartOf(...items: object[]): object {
  return { items }
}

describe('cart', () => {
  let app: INestApplication
  let database: DatabaseService
  let white: string
  let otherWhite: string
  let black: string

  beforeAll(async () => {
    app = await createTestApp()
    database = app.get(DatabaseService)

    await resetDatabase(database)

    await createCartProduct(app)

    jest.restoreAllMocks()

    white = await findSizeId(app, 'White', 42.5)
    otherWhite = await findSizeId(app, 'White', 43)
    black = await findSizeId(app, 'Black', 42)
  })

  beforeEach(async () => {
    acceptEveryCall()

    await query('delete from carts')
    await query('delete from product_photos')
    await query('delete from files')
    await query(
      'update products set is_withdrawn = false, price = 899000, old_price = 1199000',
    )
    await query('update product_sizes set stock = 5')
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  afterAll(async () => {
    await app.close()
  })

  async function query(text: string, values: unknown[] = []): Promise<void> {
    await database.db.$client.query(text, values)
  }

  async function findCarts(): Promise<unknown[]> {
    const { rows } = await database.db.$client.query<object>(
      'select user_id as "userId", token_hash as "tokenHash" from carts',
    )

    return rows
  }

  async function read(cookie: string): Promise<unknown> {
    const { body } = await askCart(app, CART, undefined, cookie)

    return body
  }

  test('reads an empty cart without a cookie and without storing', async () => {
    const reply = await askCart(app, CART)

    expect(reply.body).toEqual({ data: { cart: EMPTY_CART } })
    expect(reply.setCookie).toBe('')
    expect(await findCarts()).toEqual([])
  })

  test('adds a line and answers with the whole cart', async () => {
    const { body } = await addToCart(app, white, 2)

    expect(body).toEqual({
      data: {
        addToCart: {
          items: [
            {
              sizeId: white,
              name: 'Air Max',
              slug: 'air-max',
              color: 'White',
              size: 42.5,
              price: 899_000,
              oldPrice: 1_199_000,
              quantity: 2,
              maxQuantity: 5,
              state: 'AVAILABLE',
              sum: 1_798_000,
              photo: null,
            },
          ],
          subtotal: 2_398_000,
          discount: 600_000,
          total: 1_798_000,
        },
      },
    })
  })

  test('shows the main photo of the product', async () => {
    await query(
      `with file as (
         insert into files (key, content_type, size, state)
         select key, 'image/png', 1, 'USED' from unnest(array['a', 'b', 'c']) key
         returning id, key
       )
       insert into product_photos (product_id, file_id, alt, position, state)
       select products.id, file.id, file.key,
         array_position(array['a', 'b', 'c'], file.key),
         case file.key when 'a' then 'PENDING' else 'READY' end::photo_state
       from products, file`,
    )

    const { body } = await addToCart(app, white, 1)

    expect(body).toMatchObject({
      data: { addToCart: cartOf({ photo: { alt: 'b' } }) },
    })
  })

  test('gives a guest a cookie and keeps only the hash of it', async () => {
    const { cookie, setCookie } = await addToCart(app, white, 1)

    const [, token = ''] = cookie.split('=')
    const tokenHash = createHash('sha256').update(token).digest('hex')

    expect(setCookie).toMatch(COOKIE_PATTERN)
    expect(await findCarts()).toEqual([{ userId: null, tokenHash }])
  })

  test('keeps the cart of the cookie and renews the cookie on a change', async () => {
    const first = await addToCart(app, white, 2)

    const second = await addToCart(app, white, 3, first.cookie)

    expect(second.setCookie).toBe(first.setCookie)
    expect(second.body).toMatchObject({
      data: { addToCart: cartOf({ quantity: 5 }) },
    })
    expect(await findCarts()).toHaveLength(1)
    expect((await askCart(app, CART, undefined, first.cookie)).setCookie).toBe(
      '',
    )
  })

  test('keeps the lines in the order of adding', async () => {
    const { cookie } = await addToCart(app, black, 1)

    await addToCart(app, white, 1, cookie)
    await addToCart(app, black, 1, cookie)

    expect(await read(cookie)).toMatchObject({
      data: {
        cart: cartOf(
          { sizeId: black, quantity: 2 },
          { sizeId: white, quantity: 1 },
        ),
      },
    })
  })

  test('gives a new token for a cookie that names no cart', async () => {
    const stale = 'swoosh_cart=made-up-by-the-client'

    const { cookie } = await addToCart(app, white, 1, stale)

    expect(cookie).not.toBe(stale)
    expect(await read(stale)).toEqual({ data: { cart: EMPTY_CART } })
  })

  test('does not show the cart to another guest', async () => {
    await addToCart(app, white, 1)

    const other = await addToCart(app, black, 1)

    expect(await read(other.cookie)).toMatchObject({
      data: { cart: cartOf({ sizeId: black }) },
    })
    expect(await read('')).toEqual({ data: { cart: EMPTY_CART } })
  })

  test.each([0, -1, 11])('refuses to add %d pairs', async (quantity) => {
    await setStock(app, white, 100)

    const reply = await addToCart(app, white, quantity)

    expect(reply.body).toMatchObject(
      refusal('VALIDATION_FAILED', { quantity: 'INVALID' }),
    )
    expect(await findCarts()).toEqual([])
  })

  test.each([
    ['more than the stock', 5, 6],
    ['more than a line holds', 100, 11],
    ['a size that is sold out', 0, 1],
  ])('refuses %s and stores nothing', async (_, stock, quantity) => {
    await setStock(app, white, stock)

    const reply = await addToCart(app, white, quantity)

    expect(reply.body).toMatchObject(
      refusal('VALIDATION_FAILED', { quantity: 'INVALID' }),
    )
    expect(reply.setCookie).toBe('')
    expect(await findCarts()).toEqual([])
  })

  test.each([
    ['the stock', 5, 5],
    ['the most that a line holds', 100, 10],
  ])('refuses to grow a line above %s', async (_, stock, max) => {
    await setStock(app, white, stock)

    const { cookie } = await addToCart(app, white, max)
    const reply = await addToCart(app, white, 1, cookie)

    expect(reply.body).toMatchObject(
      refusal('VALIDATION_FAILED', { quantity: 'INVALID' }),
    )
    expect(await read(cookie)).toMatchObject({
      data: { cart: cartOf({ quantity: max }) },
    })
  })

  test('refuses a size that does not exist', async () => {
    const reply = await addToCart(app, UNKNOWN_ID, 1)

    expect(reply.body).toMatchObject(refusal('NOT_FOUND'))
    expect(await findCarts()).toEqual([])
  })

  test('refuses a size of a withdrawn product', async () => {
    await query('update products set is_withdrawn = true')

    const reply = await addToCart(app, white, 1)

    expect(reply.body).toMatchObject(refusal('NOT_FOUND'))
  })

  test('refuses an id of a size that is not an id', async () => {
    const reply = await addToCart(app, 'size', 1)

    expect(reply.body).toMatchObject(
      refusal('VALIDATION_FAILED', { sizeId: 'INVALID' }),
    )
  })

  test('refuses a new line in a full cart, but not more of an old one', async () => {
    const { cookie } = await addToCart(app, white, 1)
    const colorId = randomUUID()

    await query(
      "insert into product_colors (id, product_id, name, hex) select $1, id, 'Red', '#ff0000' from products",
      [colorId],
    )
    await query(
      `with sizes as (
         insert into product_sizes (color_id, size, stock)
         select $1, size, 5 from generate_series(20, 38) size
         returning id
       )
       insert into cart_items (cart_id, size_id, quantity)
       select carts.id, sizes.id, 1 from carts, sizes`,
      [colorId],
    )

    const refused = await addToCart(app, black, 1, cookie)
    const added = await addToCart(app, white, 1, cookie)

    expect(refused.body).toMatchObject(refusal('CONFLICT'))
    expect(added.body).toHaveProperty('data.addToCart.items.length', 20)

    await query('delete from product_colors where id = $1', [colorId])
  })

  test('shows a changed price at once', async () => {
    const { cookie } = await addToCart(app, white, 2)

    await query('update products set price = 500000, old_price = null')

    expect(await read(cookie)).toMatchObject({
      data: {
        cart: {
          items: [{ price: 500_000, oldPrice: null, sum: 1_000_000 }],
          subtotal: 1_000_000,
          discount: 0,
          total: 1_000_000,
        },
      },
    })
  })

  test.each([
    ['NOT_ENOUGH_STOCK', 'update product_sizes set stock = 1', 1],
    ['OUT_OF_STOCK', 'update product_sizes set stock = 0', 0],
    ['WITHDRAWN', 'update products set is_withdrawn = true', 0],
  ])('keeps a line and marks it %s', async (state, change, maxQuantity) => {
    const { cookie } = await addToCart(app, white, 3)

    await query(change)

    expect(await read(cookie)).toMatchObject({
      data: {
        cart: {
          items: [{ quantity: 3, maxQuantity, state }],
          total: Math.min(3, maxQuantity) * 899_000,
        },
      },
    })
  })

  test('loses the line of a removed size', async () => {
    const { cookie } = await addToCart(app, otherWhite, 1)

    await addToCart(app, white, 1, cookie)
    await query('delete from product_sizes where id = $1', [otherWhite])

    expect(await read(cookie)).toMatchObject({
      data: { cart: cartOf({ sizeId: white }) },
    })

    await query(
      'insert into product_sizes (id, color_id, size) select $1, color_id, 43 from product_sizes where id = $2',
      [otherWhite, white],
    )
  })

  test('does not take more than the stock with two additions at once', async () => {
    await setStock(app, white, 2)

    const { cookie } = await addToCart(app, white, 1)
    const holder = await database.db.$client.connect()

    await holder.query('begin; lock table cart_items in share mode')

    const input = { sizeId: white, quantity: 1 }

    const additions = [
      askCart(app, ADD_TO_CART, { input }, cookie),
      askCart(app, ADD_TO_CART, { input }, cookie),
    ]

    try {
      await waitForLockWaits(database.db, 2)
    } finally {
      await holder.query('commit')

      holder.release()
    }

    const replies = await Promise.all(additions)
    const added = replies.filter(({ setCookie }) => setCookie)

    expect(added).toHaveLength(1)
    expect(await read(cookie)).toMatchObject({
      data: { cart: cartOf({ quantity: 2 }) },
    })
  })
})
