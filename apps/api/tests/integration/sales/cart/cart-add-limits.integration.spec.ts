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
import { createTestApp } from '@tests/support/utils/app.utils'
import { ADD_TO_CART, CART } from '@tests/support/utils/cart.constants'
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

function cartOf(...items: object[]): object {
  return { items }
}

describe('cart', () => {
  let app: INestApplication
  let database: DatabaseService
  let white: string
  let black: string

  beforeAll(async () => {
    app = await createTestApp()
    database = app.get(DatabaseService)

    await resetDatabase(database)

    await createCartProduct(app)

    jest.restoreAllMocks()

    white = await findSizeId(app, 'White', 42.5)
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
