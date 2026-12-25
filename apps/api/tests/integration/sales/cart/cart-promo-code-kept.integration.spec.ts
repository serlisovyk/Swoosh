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
import { createTestApp } from '@tests/support/utils/app.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import {
  CLEAR_CART,
  REMOVE_CART_ITEM,
} from '@tests/support/utils/cart.constants'
import type { CartReply } from '@tests/support/utils/cart.types'
import {
  addToCart,
  askCart,
  findSizeId,
  refusal,
} from '@tests/support/utils/cart.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'
import {
  createProduct,
  insertCategory,
  registerAdmin,
} from '@tests/support/utils/products.utils'
import {
  APPLY_PROMO_CODE,
  PRICED_CART,
  REMOVE_PROMO_CODE,
} from '@tests/support/utils/promo-codes.constants'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const FULL_PRICE = 10_001
const PRICE = 9000
const OLD_PRICE = 12_000

function appliedTo(code: string, discount: number, problem?: string): object {
  return { code, discount, problem: problem ?? null }
}

function cartWith(operation: string, cart: object): object {
  return { data: { [operation]: cart } }
}

describe('the promo code of a cart', () => {
  let app: INestApplication
  let database: DatabaseService
  let reduced: string
  let full: string

  beforeAll(async () => {
    app = await createTestApp()
    database = app.get(DatabaseService)

    await resetDatabase(database)

    const admin = await registerAdmin(app)
    const categoryId = await insertCategory(app, 'Sneakers', 'sneakers')

    await createProduct(app, admin, categoryId, {
      price: PRICE,
      oldPrice: OLD_PRICE,
    })

    await createProduct(app, admin, categoryId, {
      name: 'Forum',
      slug: 'forum',
      price: FULL_PRICE,
      oldPrice: null,
      colors: [{ name: 'Green', hex: '#00ff00', sizes: [40, 41, 42] }],
    })

    jest.restoreAllMocks()

    reduced = await findSizeId(app, 'White', 42.5)
    full = await findSizeId(app, 'Green', 40)
  })

  beforeEach(async () => {
    acceptCaptcha()
    acceptEveryCall()

    await query('delete from carts')
    await query('delete from promo_codes')
    await query("delete from users where email <> 'admin@example.com'")
    await query('update product_sizes set stock = 5')
    await query('update products set price = $1 where old_price is null', [
      FULL_PRICE,
    ])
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

  async function insertCode(code: string, changes = ''): Promise<void> {
    await query(
      'insert into promo_codes (code, percent, is_active) values ($1, 10, true)',
      [code],
    )

    if (changes) await changeCode(code, changes)
  }

  async function changeCode(code: string, changes: string): Promise<void> {
    await query(`update promo_codes set ${changes} where code = $1`, [code])
  }

  function apply(code: string, cookie: string): Promise<CartReply> {
    return askCart(app, APPLY_PROMO_CODE, { input: { code } }, cookie)
  }

  async function read(cookie: string): Promise<unknown> {
    const { body } = await askCart(app, PRICED_CART, undefined, cookie)

    return body
  }

  async function fillCart(cookie = ''): Promise<string> {
    const reply = await addToCart(app, reduced, 1, cookie)

    const kept = reply.cookie || cookie

    await addToCart(app, full, 1, kept)

    return kept
  }

  test('keeps a code that stops to fit and counts it again', async () => {
    await insertCode('SAVE')

    const cookie = await fillCart()

    await apply('SAVE', cookie)
    await changeCode('SAVE', 'is_active = false')

    expect(await read(cookie)).toMatchObject(
      cartWith('cart', {
        total: PRICE + FULL_PRICE,
        promoCode: appliedTo('SAVE', 0, 'SWITCHED_OFF'),
      }),
    )

    await changeCode('SAVE', 'is_active = true')

    expect(await read(cookie)).toMatchObject(
      cartWith('cart', { promoCode: appliedTo('SAVE', 1000) }),
    )
  })

  test('keeps a code while the lines change', async () => {
    await insertCode('SAVE')

    const cookie = await fillCart()

    await apply('SAVE', cookie)
    await askCart(app, REMOVE_CART_ITEM, { input: { sizeId: full } }, cookie)

    expect(await read(cookie)).toMatchObject(
      cartWith('cart', {
        total: PRICE,
        promoCode: appliedTo('SAVE', 0, 'NO_FULL_PRICE_ITEMS'),
      }),
    )

    await askCart(app, CLEAR_CART, undefined, cookie)
    await addToCart(app, full, 1, cookie)

    expect(await read(cookie)).toMatchObject(
      cartWith('cart', { promoCode: appliedTo('SAVE', 1000) }),
    )
  })

  test('takes the code out', async () => {
    await insertCode('SAVE')

    const cookie = await fillCart()

    await apply('SAVE', cookie)

    const reply = await askCart(app, REMOVE_PROMO_CODE, undefined, cookie)

    expect(reply.body).toMatchObject(
      cartWith('removePromoCode', {
        total: PRICE + FULL_PRICE,
        promoCode: null,
      }),
    )
  })

  test('takes nothing out of a cart that does not exist', async () => {
    const reply = await askCart(app, REMOVE_PROMO_CODE)

    expect(reply.body).toMatchObject(
      cartWith('removePromoCode', { items: [], promoCode: null }),
    )
    expect(reply.setCookie).toBe('')
  })

  test('works the same for a signed-in buyer', async () => {
    await insertCode('SAVE')

    const session = await registerCustomer(app, 'buyer@example.com', 'secret1')

    await fillCart(session)

    const applied = await apply('save', session)

    expect(applied.body).toMatchObject(
      cartWith('applyPromoCode', { promoCode: appliedTo('SAVE', 1000) }),
    )
    expect(await read(session)).toMatchObject(
      cartWith('cart', { promoCode: appliedTo('SAVE', 1000) }),
    )

    const refused = await apply('OTHER', session)

    expect(refused.body).toMatchObject(
      refusal('VALIDATION_FAILED', { code: 'INVALID' }),
    )

    const removed = await askCart(app, REMOVE_PROMO_CODE, undefined, session)

    expect(removed.body).toMatchObject(
      cartWith('removePromoCode', { promoCode: null }),
    )
  })

  test('brings the cart of the guest along when a buyer applies', async () => {
    await insertCode('SAVE')

    const session = await registerCustomer(app, 'buyer@example.com', 'secret1')
    const guest = await fillCart()

    const reply = await apply('SAVE', `${session}; ${guest}`)

    expect(reply.body).toMatchObject(
      cartWith('applyPromoCode', {
        items: [{ sizeId: reduced }, { sizeId: full }],
        promoCode: appliedTo('SAVE', 1000),
      }),
    )
  })

  test('brings the cart of the guest along when a buyer removes', async () => {
    const session = await registerCustomer(app, 'buyer@example.com', 'secret1')
    const guest = await fillCart()

    const reply = await askCart(
      app,
      REMOVE_PROMO_CODE,
      undefined,
      `${session}; ${guest}`,
    )

    expect(reply.body).toMatchObject(
      cartWith('removePromoCode', {
        items: [{ sizeId: reduced }, { sizeId: full }],
      }),
    )
  })

  test.each([
    ['applying', APPLY_PROMO_CODE, { input: { code: 'SAVE' } }],
    ['removing', REMOVE_PROMO_CODE, undefined],
  ])('prolongs the cart by %s', async (_, operation, variables) => {
    await insertCode('SAVE')

    const cookie = await fillCart()

    await query("update carts set updated_at = now() - interval '20 days'")
    await askCart(app, operation, variables, cookie)

    const { rowCount } = await database.db.$client.query(
      "select from carts where updated_at > now() - interval '1 day'",
    )

    expect(rowCount).toBe(1)
  })

  test.each([
    ['takes the code of the guest', 'GUEST', '', 'GUEST'],
    ['replaces the code of the buyer', 'GUEST', 'OWN', 'GUEST'],
    ['keeps the code of the buyer without another', '', 'OWN', 'OWN'],
  ])('%s on a join', async (_, guestCode, ownCode, kept) => {
    await insertCode('OWN')
    await insertCode('GUEST')

    const session = await registerCustomer(app, 'buyer@example.com', 'secret1')

    await fillCart(session)

    if (ownCode) await apply(ownCode, session)

    const guest = await fillCart()

    if (guestCode) await apply(guestCode, guest)

    expect(await read(`${session}; ${guest}`)).toMatchObject(
      cartWith('cart', { promoCode: appliedTo(kept, 2000) }),
    )
  })
})
