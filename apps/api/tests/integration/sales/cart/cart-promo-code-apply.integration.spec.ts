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
import { refusal } from '@tests/support/utils/answers.utils'
import { createTestApp } from '@tests/support/utils/app.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { addToCart, findSizeId } from '@tests/support/utils/cart.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'
import {
  FULL_PRICE,
  REDUCED_OLD_PRICE,
  REDUCED_PRICE,
} from '@tests/support/utils/orders.constants'
import { createOrderProducts } from '@tests/support/utils/orders.utils'
import {
  appliedTo,
  applyCode,
  cartWith,
  fillPricedCart,
  insertCode,
  readPricedCart,
} from '@tests/support/utils/promo-codes.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

describe('the promo code of a cart', () => {
  let app: INestApplication
  let database: DatabaseService
  let reduced: string
  let full: string

  beforeAll(async () => {
    app = await createTestApp()
    database = app.get(DatabaseService)

    await resetDatabase(database)

    await createOrderProducts(app)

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

  function fillCart(cookie = ''): Promise<string> {
    return fillPricedCart(app, reduced, full, cookie)
  }

  test('takes the discount from the lines without an old price', async () => {
    await insertCode(app, 'SAVE10')

    const cookie = await fillCart()

    const reply = await applyCode(app, '  save10 ', cookie)

    expect(reply.body).toEqual(
      cartWith('applyPromoCode', {
        items: [{ sizeId: reduced }, { sizeId: full }],
        subtotal: REDUCED_OLD_PRICE + FULL_PRICE,
        discount: REDUCED_OLD_PRICE - REDUCED_PRICE,
        total: REDUCED_PRICE + FULL_PRICE - 1000,
        promoCode: appliedTo('SAVE10', 1000),
      }),
    )
    expect(reply.cookie).toBe(cookie)
    expect(await readPricedCart(app, cookie)).toMatchObject(
      cartWith('cart', { promoCode: appliedTo('SAVE10', 1000) }),
    )
  })

  test('never takes more than the full price sum', async () => {
    await insertCode(app, 'BIG', 'percent = null, amount = 50000')

    const reply = await applyCode(app, 'BIG', await fillCart())

    expect(reply.body).toMatchObject(
      cartWith('applyPromoCode', {
        total: REDUCED_PRICE,
        promoCode: appliedTo('BIG', FULL_PRICE),
      }),
    )
  })

  test('takes a discount beyond the range of an integer', async () => {
    await insertCode(app, 'ALL', 'percent = 100')
    await query('update product_sizes set stock = 10')
    await query('update products set price = 100000000 where old_price is null')

    let cookie = ''

    for (const size of [40, 41, 42]) {
      const sizeId = await findSizeId(app, 'Green', size)

      const reply = await addToCart(app, sizeId, 10, cookie)

      cookie = reply.cookie
    }

    const reply = await applyCode(app, 'ALL', cookie)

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
    await insertCode(app, 'ONCE', 'max_uses = 1')

    await applyCode(app, 'ONCE', await fillCart())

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
    await insertCode(app, 'KEPT')
    await insertCode(app, 'SAVE', changes)

    const cookie = await fillCart()

    await applyCode(app, 'KEPT', cookie)

    const reply = await applyCode(app, 'SAVE', cookie)

    expect(reply.body).toMatchObject(
      refusal('VALIDATION_FAILED', { code: reason }),
    )
    expect(await readPricedCart(app, cookie)).toMatchObject(
      cartWith('cart', { promoCode: appliedTo('KEPT', 1000) }),
    )
  })

  test('refuses a code for a cart of reduced products', async () => {
    await insertCode(app, 'SAVE')

    const { cookie } = await addToCart(app, reduced, 1)

    const reply = await applyCode(app, 'SAVE', cookie)

    expect(reply.body).toMatchObject(
      refusal('VALIDATION_FAILED', { code: 'NO_FULL_PRICE_ITEMS' }),
    )
  })

  test('refuses a code without a cart and stores none', async () => {
    await insertCode(app, 'SAVE')

    const reply = await applyCode(app, 'SAVE', '')

    expect(reply.body).toMatchObject(
      refusal('VALIDATION_FAILED', { code: 'NO_FULL_PRICE_ITEMS' }),
    )
    expect(reply.setCookie).toBe('')
  })

  test('refuses an empty code', async () => {
    const reply = await applyCode(app, '  ', '')

    expect(reply.body).toMatchObject(
      refusal('VALIDATION_FAILED', { code: 'REQUIRED' }),
    )
  })

  test('replaces the code with another', async () => {
    await insertCode(app, 'FIRST')
    await insertCode(app, 'SECOND', 'percent = null, amount = 500')

    const cookie = await fillCart()

    await applyCode(app, 'FIRST', cookie)

    const reply = await applyCode(app, 'SECOND', cookie)

    expect(reply.body).toMatchObject(
      cartWith('applyPromoCode', { promoCode: appliedTo('SECOND', 500) }),
    )
  })

  test('stops the guessing of codes', async () => {
    jest.restoreAllMocks()

    for (let call = 0; call < 5; call += 1) {
      const reply = await applyCode(app, 'GUESS', '')

      expect(reply.body).toMatchObject(
        refusal('VALIDATION_FAILED', { code: 'INVALID' }),
      )
    }

    const reply = await applyCode(app, 'GUESS', '')

    expect(reply.body).toMatchObject(refusal('TOO_MANY_REQUESTS'))
  })
})
