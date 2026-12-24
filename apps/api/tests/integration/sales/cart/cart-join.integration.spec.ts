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
  setStock,
} from '@tests/support/utils/cart.utils'
import {
  resetDatabase,
  waitForLockWaits,
} from '@tests/support/utils/database.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const EMAIL = 'buyer@example.com'
const PASSWORD = 'secret123'

const REMOVED_COOKIE = 'swoosh_cart=; Max-Age=0; Path=/; HttpOnly; SameSite=Lax'

const LOGIN = `mutation ($input: LoginInput!) {
  login(input: $input) { id }
}`

function cartOf(...items: object[]): object {
  return { data: { cart: { items } } }
}

describe('the cart of a signed-in buyer', () => {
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
    acceptCaptcha()
    acceptEveryCall()

    await query('delete from carts')
    await query("delete from users where email <> 'admin@example.com'")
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

  async function countCarts(): Promise<unknown> {
    const { rows } = await database.db.$client.query<object>(
      'select count(user_id)::int as users, count(token_hash)::int as guests from carts',
    )

    return rows[0]
  }

  function register(): Promise<string> {
    return registerCustomer(app, EMAIL, PASSWORD)
  }

  async function login(): Promise<string> {
    const input = { email: EMAIL, password: PASSWORD }
    const headers = { 'cf-turnstile-token': 'a-token' }

    const response = await postQuery(app, LOGIN, { input }, headers)

    const [cookie = ''] = (response.headers.get('set-cookie') ?? '').split(';')

    return cookie
  }

  async function fillGuestCart(
    sizeId: string,
    quantity: number,
  ): Promise<string> {
    const { cookie } = await addToCart(app, sizeId, quantity)

    return cookie
  }

  function read(...cookies: string[]): Promise<CartReply> {
    return askCart(app, CART, undefined, cookies.join('; '))
  }

  test('is one on every device', async () => {
    const first = await register()

    const added = await addToCart(app, white, 2, first)

    const second = await login()

    expect(added.setCookie).toBe('')
    expect((await read(second)).body).toMatchObject(
      cartOf({ sizeId: white, quantity: 2 }),
    )
    expect(await countCarts()).toEqual({ users: 1, guests: 0 })
  })

  test('is changed, loses a line and is cleared', async () => {
    const session = await register()

    await addToCart(app, white, 3, session)
    await addToCart(app, black, 1, session)

    const input = { sizeId: white, quantity: 1 }
    const changed = await askCart(app, CHANGE_CART_ITEM, { input }, session)
    const removed = await askCart(
      app,
      REMOVE_CART_ITEM,
      { input: { sizeId: white } },
      session,
    )
    const cleared = await askCart(app, CLEAR_CART, undefined, session)

    expect(changed.body).toMatchObject({
      data: {
        changeCartItem: { items: [{ quantity: 1 }, { sizeId: black }] },
      },
    })
    expect(removed.body).toMatchObject({
      data: { removeCartItem: { items: [{ sizeId: black }] } },
    })
    expect(cleared.body).toEqual({ data: { clearCart: EMPTY_CART } })
    expect(changed.setCookie + removed.setCookie + cleared.setCookie).toBe('')
    expect((await read(session)).body).toEqual({ data: { cart: EMPTY_CART } })
  })

  test('takes the cart of the guest before the first change', async () => {
    const guest = await fillGuestCart(white, 2)
    const session = await register()

    const input = { sizeId: white, quantity: 4 }
    const cookies = `${session}; ${guest}`
    const reply = await askCart(app, CHANGE_CART_ITEM, { input }, cookies)

    expect(reply.setCookie).toBe(REMOVED_COOKIE)
    expect(reply.body).toMatchObject({
      data: { changeCartItem: { items: [{ quantity: 4 }] } },
    })
    expect(await countCarts()).toEqual({ users: 1, guests: 0 })
  })

  test.each([
    ['with a line', 1, [2, 1]],
    ['that was emptied', 0, [2]],
  ])(
    'waits for an addition to a guest cart %s',
    async (_, lines, quantities) => {
      const session = await register()

      await addToCart(app, black, 1, session)

      const guest = await fillGuestCart(white, 1)

      if (lines === 0) await askCart(app, CLEAR_CART, undefined, guest)

      const holder = await database.db.$client.connect()
      const requests: Promise<CartReply>[] = []

      await holder.query('begin; lock table cart_items in share mode')

      try {
        requests.push(addToCart(app, black, 1, guest))

        await waitForLockWaits(database.db, 1)

        requests.push(read(session, guest))

        await waitForLockWaits(database.db, 2)
      } finally {
        await holder.query('commit')

        holder.release()
      }

      await Promise.all(requests)

      const items = quantities.map((quantity) => ({ quantity }))

      expect((await read(session)).body).toMatchObject(cartOf(...items))
      expect(await countCarts()).toEqual({ users: 1, guests: 0 })
    },
  )

  test('takes the cart of the guest after a registration', async () => {
    const guest = await fillGuestCart(white, 2)
    const session = await register()

    const reply = await read(session, guest)

    expect(reply.setCookie).toBe(REMOVED_COOKIE)
    expect(reply.body).toMatchObject(cartOf({ sizeId: white, quantity: 2 }))
    expect(await countCarts()).toEqual({ users: 1, guests: 0 })
    expect((await read(guest)).body).toEqual({ data: { cart: EMPTY_CART } })
  })

  test('adds up the quantities after a login', async () => {
    const session = await register()

    await addToCart(app, white, 1, session)

    const guest = await fillGuestCart(white, 2)

    await addToCart(app, black, 1, guest)

    const reply = await read(await login(), guest)

    expect(reply.body).toMatchObject(
      cartOf({ sizeId: white, quantity: 3 }, { sizeId: black, quantity: 1 }),
    )
  })

  test.each([
    ['the stock', 5, 4, 3, 5],
    ['the most that a line holds', 100, 7, 6, 10],
    ['the quantity that the buyer had', 1, 3, 1, 3],
    ['the quantity that the guest had', 1, 1, 3, 3],
  ])('adds up to %s', async (_, stock, own, fromGuest, expected) => {
    await setStock(app, white, 100)

    const session = await register()

    await addToCart(app, white, own, session)

    const guest = await fillGuestCart(white, fromGuest)

    await setStock(app, white, stock)

    expect((await read(session, guest)).body).toMatchObject(
      cartOf({ quantity: expected }),
    )
  })

  test.each([
    ['a line fits', 19, 20],
    ['no line fits', 20, 20],
  ])('keeps at most 20 lines when %s', async (_, own, expected) => {
    const session = await register()
    const guest = await fillGuestCart(white, 1)

    await addToCart(app, black, 1, guest)

    await addOtherLines(own)

    const reply = await read(session, guest)

    expect(reply.body).toHaveProperty('data.cart.items.length', expected)
    expect(await countCarts()).toEqual({ users: 1, guests: 0 })

    await query("delete from product_colors where name = 'Red'")
  })

  async function addOtherLines(count: number): Promise<void> {
    await query(
      `with color as (
         insert into product_colors (name, hex, product_id)
         select 'Red', '#ff0000', id from products returning id
       ), sizes as (
         insert into product_sizes (color_id, size, stock)
         select color.id, size, 5 from color, generate_series(20, 19 + $1) size
         returning id
       ), cart as (
         insert into carts (user_id)
         select id from users where email = $2 returning id
       )
       insert into cart_items (cart_id, size_id, quantity)
       select cart.id, sizes.id, 1 from cart, sizes`,
      [count, EMAIL],
    )
  }

  test('joins before a change and keeps the change', async () => {
    const guest = await fillGuestCart(white, 2)
    const session = await register()

    const reply = await addToCart(app, white, 1, `${session}; ${guest}`)

    expect(reply.setCookie).toBe(REMOVED_COOKIE)
    expect(reply.body).toMatchObject({
      data: { addToCart: { items: [{ quantity: 3 }] } },
    })
  })

  test('removes a cookie that names no cart', async () => {
    const session = await register()

    const reply = await read(session, 'swoosh_cart=gone')

    expect(reply.setCookie).toBe(REMOVED_COOKIE)
    expect(await countCarts()).toEqual({ users: 1, guests: 0 })
  })

  test('joins once when two requests come at once', async () => {
    const session = await register()

    await addToCart(app, white, 1, session)

    const guest = await fillGuestCart(white, 1)
    const holder = await database.db.$client.connect()

    await holder.query('begin; lock table cart_items in share mode')

    const reads = [read(session, guest), read(session, guest)]

    try {
      await waitForLockWaits(database.db, 2)
    } finally {
      await holder.query('commit')

      holder.release()
    }

    await Promise.all(reads)

    expect((await read(session)).body).toMatchObject(cartOf({ quantity: 2 }))
  })

  test('is read by nobody after the session ended', async () => {
    const session = await register()

    await addToCart(app, white, 1, session)
    await query("update sessions set expires_at = now() - interval '1 second'")

    expect((await read(session)).body).toEqual({ data: { cart: EMPTY_CART } })
  })
})
