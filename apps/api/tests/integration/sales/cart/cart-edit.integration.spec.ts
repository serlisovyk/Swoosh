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
  CART,
  CHANGE_CART_ITEM,
  CLEAR_CART,
  EMPTY_CART,
  REMOVE_CART_ITEM,
} from '@tests/support/utils/cart.constants'
import type { CartReply } from '@tests/support/utils/cart.types'
import {
  addToCart,
  askCart,
  createCartProduct,
  findSizeId,
  refusal,
  setStock,
} from '@tests/support/utils/cart.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'
import { UNKNOWN_ID } from '@tests/support/utils/products.constants'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

describe('changes of a cart', () => {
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

    await database.db.$client.query('delete from carts')
    await database.db.$client.query('update products set is_withdrawn = false')
    await database.db.$client.query('update product_sizes set stock = 5')
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  afterAll(async () => {
    await app.close()
  })

  async function fill(): Promise<CartReply> {
    const first = await addToCart(app, white, 3)

    await addToCart(app, black, 1, first.cookie)

    return first
  }

  function change(
    sizeId: string,
    quantity: number,
    cookie: string,
  ): Promise<CartReply> {
    const input = { sizeId, quantity }

    return askCart(app, CHANGE_CART_ITEM, { input }, cookie)
  }

  function remove(sizeId: string, cookie?: string): Promise<CartReply> {
    return askCart(app, REMOVE_CART_ITEM, { input: { sizeId } }, cookie)
  }

  async function read(cookie: string): Promise<unknown> {
    const { body } = await askCart(app, CART, undefined, cookie)

    return body
  }

  async function countCarts(): Promise<number> {
    const { rowCount } = await database.db.$client.query('select from carts')

    return rowCount ?? 0
  }

  test('sets the quantity of a line and renews the cookie', async () => {
    const { cookie, setCookie } = await fill()

    const reply = await change(white, 1, cookie)

    expect(reply.setCookie).toBe(setCookie)
    expect(reply.body).toMatchObject({
      data: {
        changeCartItem: {
          items: [
            { sizeId: white, quantity: 1 },
            { sizeId: black, quantity: 1 },
          ],
        },
      },
    })
  })

  test('lowers a line to the stock that is left', async () => {
    const { cookie } = await fill()

    await setStock(app, white, 2)

    const reply = await change(white, 2, cookie)

    expect(reply.body).toMatchObject({
      data: {
        changeCartItem: {
          items: [{ quantity: 2, state: 'AVAILABLE' }, { sizeId: black }],
        },
      },
    })
  })

  test.each([
    ['more than the stock', 6],
    ['more than a line holds', 11],
    ['nothing', 0],
  ])('refuses %s and changes nothing', async (_, quantity) => {
    const { cookie } = await fill()

    const reply = await change(white, quantity, cookie)

    expect(reply.body).toMatchObject(
      refusal('VALIDATION_FAILED', { quantity: 'INVALID' }),
    )
    expect(await read(cookie)).toMatchObject({
      data: { cart: { items: [{ quantity: 3 }, { quantity: 1 }] } },
    })
  })

  test.each([
    ['a size that is not in the cart', () => black],
    ['a size that does not exist', () => UNKNOWN_ID],
  ])('does not change %s', async (_, sizeId) => {
    const { cookie } = await addToCart(app, white, 1)

    const reply = await change(sizeId(), 1, cookie)

    expect(reply.body).toMatchObject(refusal('NOT_FOUND'))
  })

  test('does not change a line of a withdrawn product', async () => {
    const { cookie } = await fill()

    await database.db.$client.query('update products set is_withdrawn = true')

    const reply = await change(white, 1, cookie)

    expect(reply.body).toMatchObject(refusal('NOT_FOUND'))
  })

  test('does not change a cart for a guest without one', async () => {
    const reply = await change(white, 1, '')

    expect(reply.body).toMatchObject(refusal('NOT_FOUND'))
    expect(reply.setCookie).toBe('')
    expect(await countCarts()).toBe(0)
  })

  test('removes a line, also of a withdrawn product', async () => {
    const { cookie, setCookie } = await fill()

    await database.db.$client.query('update products set is_withdrawn = true')

    const reply = await remove(white, cookie)

    expect(reply.setCookie).toBe(setCookie)
    expect(reply.body).toMatchObject({
      data: { removeCartItem: { items: [{ sizeId: black }] } },
    })
  })

  test('answers with the cart when there is no such line', async () => {
    const { cookie } = await addToCart(app, white, 1)

    const reply = await remove(black, cookie)

    expect(reply.body).toMatchObject({
      data: { removeCartItem: { items: [{ sizeId: white }] } },
    })
  })

  test('removes every line', async () => {
    const { cookie } = await fill()

    const reply = await askCart(app, CLEAR_CART, undefined, cookie)

    expect(reply.body).toEqual({ data: { clearCart: EMPTY_CART } })
    expect(await read(cookie)).toEqual({ data: { cart: EMPTY_CART } })
  })

  test('stores nothing when a guest without a cart removes or clears', async () => {
    const removed = await remove(white)
    const cleared = await askCart(app, CLEAR_CART)

    expect(removed.body).toEqual({ data: { removeCartItem: EMPTY_CART } })
    expect(cleared.body).toEqual({ data: { clearCart: EMPTY_CART } })
    expect(removed.setCookie + cleared.setCookie).toBe('')
    expect(await countCarts()).toBe(0)
  })

  test('does not touch the cart of another guest', async () => {
    const first = await fill()
    const other = await addToCart(app, white, 1)

    await remove(white, other.cookie)
    await askCart(app, CLEAR_CART, undefined, other.cookie)

    expect(await read(first.cookie)).toMatchObject({
      data: { cart: { items: [{ quantity: 3 }, { quantity: 1 }] } },
    })
  })
})
