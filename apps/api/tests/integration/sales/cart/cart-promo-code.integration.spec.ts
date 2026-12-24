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

  test('takes the discount from the lines without an old price', async () => {
    await insertCode('SAVE10')

    const cookie = await fillCart()

    const reply = await apply('  save10 ', cookie)

    expect(reply.body).toEqual(
      cartWith('applyPromoCode', {
        items: [{ sizeId: reduced }, { sizeId: full }],
        subtotal: OLD_PRICE + FULL_PRICE,
        discount: OLD_PRICE - PRICE,
        total: PRICE + FULL_PRICE - 1000,
        promoCode: appliedTo('SAVE10', 1000),
      }),
    )
    expect(reply.cookie).toBe(cookie)
    expect(await read(cookie)).toMatchObject(
      cartWith('cart', { promoCode: appliedTo('SAVE10', 1000) }),
    )
  })

  test('never takes more than the full price sum', async () => {
    await insertCode('BIG', 'percent = null, amount = 50000')

    const reply = await apply('BIG', await fillCart())

    expect(reply.body).toMatchObject(
      cartWith('applyPromoCode', {
        total: PRICE,
        promoCode: appliedTo('BIG', FULL_PRICE),
      }),
    )
  })

  test('takes a discount beyond the range of an integer', async () => {
    await insertCode('ALL', 'percent = 100')
    await query('update product_sizes set stock = 10')
    await query('update products set price = 100000000 where old_price is null')

    let cookie = ''

    for (const size of [40, 41, 42]) {
      const sizeId = await findSizeId(app, 'Green', size)

      const reply = await addToCart(app, sizeId, 10, cookie)

      cookie = reply.cookie
    }

    const reply = await apply('ALL', cookie)

    await query('update products set price = $1 where old_price is null', [
      FULL_PRICE,
    ])

    expect(reply.body).toMatchObject(
      cartWith('applyPromoCode', {
        total: 0,
        promoCode: appliedTo('ALL', 3_000_000_000),
      }),
    )
  })

  test('does not spend a use', async () => {
    await insertCode('ONCE', 'max_uses = 1')

    await apply('ONCE', await fillCart())

    const { rows } = await database.db.$client.query<object>(
      'select uses from promo_codes',
    )

    expect(rows).toEqual([{ uses: 0 }])
  })

  test.each([
    ['INVALID', 'code = upper($$other$$)'],
    ['SWITCHED_OFF', 'is_active = false'],
    ['EXPIRED', "expires_at = now() - interval '1 second'"],
    ['USED_UP', 'max_uses = 2, uses = 2'],
    ['BELOW_MINIMUM', `minimum_sum = ${FULL_PRICE + 1}`],
  ])('refuses a code with %s and keeps the other', async (reason, changes) => {
    await insertCode('KEPT')
    await insertCode('SAVE', changes)

    const cookie = await fillCart()

    await apply('KEPT', cookie)

    const reply = await apply('SAVE', cookie)

    expect(reply.body).toMatchObject(
      refusal('VALIDATION_FAILED', { code: reason }),
    )
    expect(await read(cookie)).toMatchObject(
      cartWith('cart', { promoCode: appliedTo('KEPT', 1000) }),
    )
  })

  test('refuses a code for a cart of reduced products', async () => {
    await insertCode('SAVE')

    const { cookie } = await addToCart(app, reduced, 1)

    const reply = await apply('SAVE', cookie)

    expect(reply.body).toMatchObject(
      refusal('VALIDATION_FAILED', { code: 'NO_FULL_PRICE_ITEMS' }),
    )
  })

  test('refuses a code without a cart and stores none', async () => {
    await insertCode('SAVE')

    const reply = await apply('SAVE', '')

    expect(reply.body).toMatchObject(
      refusal('VALIDATION_FAILED', { code: 'NO_FULL_PRICE_ITEMS' }),
    )
    expect(reply.setCookie).toBe('')
  })

  test('refuses an empty code', async () => {
    const reply = await apply('  ', '')

    expect(reply.body).toMatchObject(
      refusal('VALIDATION_FAILED', { code: 'REQUIRED' }),
    )
  })

  test('replaces the code with another', async () => {
    await insertCode('FIRST')
    await insertCode('SECOND', 'percent = null, amount = 500')

    const cookie = await fillCart()

    await apply('FIRST', cookie)

    const reply = await apply('SECOND', cookie)

    expect(reply.body).toMatchObject(
      cartWith('applyPromoCode', { promoCode: appliedTo('SECOND', 500) }),
    )
  })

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

  test('stops the guessing of codes', async () => {
    jest.restoreAllMocks()

    for (let call = 0; call < 5; call += 1) {
      const reply = await apply('GUESS', '')

      expect(reply.body).toMatchObject(
        refusal('VALIDATION_FAILED', { code: 'INVALID' }),
      )
    }

    const reply = await apply('GUESS', '')

    expect(reply.body).toMatchObject(refusal('TOO_MANY_REQUESTS'))
  })
})
