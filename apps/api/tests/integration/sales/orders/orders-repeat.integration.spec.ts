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
import type { CartReply } from '@tests/support/utils/cart.types'
import {
  addToCart,
  askCart,
  findSizeId,
  refusal,
  setStock,
} from '@tests/support/utils/cart.utils'
import {
  resetDatabase,
  startWhileLocked,
  waitForLockWaits,
} from '@tests/support/utils/database.utils'
import { createJobsApp } from '@tests/support/utils/jobs.utils'
import {
  FULL_PRICE,
  PICKUP_ORDER,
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

const REQUEST_ID = '11111111-1111-4111-8111-111111111111'

const LOCK_SIZES = 'select from product_sizes for no key update'

const LOCK_PROMO_CODES = 'select from promo_codes for no key update'

function toBodies(results: PromiseSettledResult<CartReply>[]): unknown[] {
  return results.map((result): unknown =>
    result.status === 'fulfilled' ? result.value.body : result.reason,
  )
}

function findRefusal(results: PromiseSettledResult<CartReply>[]): unknown {
  return toBodies(results).find(
    (body) => typeof body === 'object' && body !== null && 'errors' in body,
  )
}

describe('orders at the same moment', () => {
  let app: INestApplication
  let database: DatabaseService
  let reduced: string
  let full: string
  let other: string

  beforeAll(async () => {
    const emptyApp = await createJobsApp()

    await resetDatabase(emptyApp.get(DatabaseService))

    await emptyApp.close()

    app = await createTestApp()
    database = app.get(DatabaseService)

    await createOrderProducts(app)

    reduced = await findSizeId(app, 'White', 42.5)
    full = await findSizeId(app, 'Green', 40)
    other = await findSizeId(app, 'Green', 41)
  })

  beforeEach(async () => {
    acceptCaptcha()
    acceptEveryCall()

    await query('delete from orders')
    await query('delete from carts')
    await query('delete from promo_codes')
    await query("delete from users where email <> 'admin@example.com'")
    await query('update product_sizes set stock = 5')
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

  async function createCart(...sizeIds: string[]): Promise<string> {
    let cookie = ''

    for (const sizeId of sizeIds) {
      const reply = await addToCart(app, sizeId, 1, cookie)

      cookie = reply.cookie || cookie
    }

    return cookie
  }

  async function applyCode(cookie: string): Promise<void> {
    await askCart(app, APPLY_PROMO_CODE, { input: { code: 'sale' } }, cookie)
  }

  function order(cookie: string, total: number, changes: object = {}) {
    const input = { ...PICKUP_ORDER, expectedTotal: total, ...changes }

    return sendOrder(app, input, cookie)
  }

  async function countOrders(): Promise<number> {
    const rows = await selectRows(app, 'select id from orders')

    return rows.length
  }

  async function readStock(sizeId: string): Promise<unknown[]> {
    return selectRows(
      app,
      `select stock from product_sizes where id = '${sizeId}'`,
    )
  }

  test.each([
    ['a guest', async () => ''],
    ['a user', () => registerCustomer(app, 'john@example.com', 'secret123')],
  ])('answers a repeat of %s with the first order', async (_, signIn) => {
    await insertPromoCode(app, {})

    const session = await signIn()
    const added = await addToCart(app, full, 1, session)
    const cookie = session || added.cookie

    await applyCode(cookie)

    const total = FULL_PRICE - Math.round(FULL_PRICE / 10)

    const first = await order(cookie, total, { requestId: REQUEST_ID })
    const second = await order(cookie, total, { requestId: REQUEST_ID })

    expect(second.body).toEqual(first.body)
    expect(await countOrders()).toBe(1)
    expect(await readStock(full)).toEqual([{ stock: 4 }])
    expect(await selectRows(app, 'select uses from promo_codes')).toEqual([
      { uses: 1 },
    ])
  })

  test('leaves a new cart alone on a repeat', async () => {
    const cookie = await createCart(full)
    const first = await order(cookie, FULL_PRICE, { requestId: REQUEST_ID })
    const filled = await createCart(other)

    const second = await order(filled, FULL_PRICE, { requestId: REQUEST_ID })

    expect(second.body).toEqual(first.body)
    expect(await selectRows(app, 'select id from carts')).toHaveLength(1)
    expect(await readStock(other)).toEqual([{ stock: 5 }])
  })

  test.each([
    ['a guest', async () => ''],
    ['a user', () => registerCustomer(app, 'john@example.com', 'secret123')],
  ])('makes one order of a form %s sends twice at once', async (_, signIn) => {
    const session = await signIn()
    const added = await addToCart(app, full, 1, session)
    const cookie = session || added.cookie

    const send = () => order(cookie, FULL_PRICE, { requestId: REQUEST_ID })

    const results = await startWhileLocked(database, LOCK_SIZES, send, send)

    const [first, second] = toBodies(results)

    expect(first).toMatchObject({ data: { createOrder: {} } })
    expect(second).toEqual(first)
    expect(await countOrders()).toBe(1)
    expect(await readStock(full)).toEqual([{ stock: 4 }])
  })

  test('gives the last pair to one of two buyers', async () => {
    await setStock(app, full, 1)

    const first = await createCart(full)
    const second = await createCart(full)

    const results = await startWhileLocked(
      database,
      LOCK_SIZES,
      () => order(first, FULL_PRICE),
      () => order(second, FULL_PRICE),
    )

    expect(findRefusal(results)).toMatchObject(
      refusal('VALIDATION_FAILED', { cart: 'UNAVAILABLE' }),
    )
    expect(await countOrders()).toBe(1)
    expect(await readStock(full)).toEqual([{ stock: 0 }])
  })

  test('takes the same sizes from two carts without a deadlock', async () => {
    const first = await createCart(full, reduced, other)
    const second = await createCart(other, reduced, full)
    const total = 2 * FULL_PRICE + REDUCED_PRICE

    const results = await startWhileLocked(
      database,
      LOCK_SIZES,
      () => order(first, total),
      () => order(second, total),
    )

    for (const body of toBodies(results)) {
      expect(body).toMatchObject({ data: { createOrder: {} } })
    }

    expect(await readStock(full)).toEqual([{ stock: 3 }])
    expect(await readStock(reduced)).toEqual([{ stock: 3 }])
    expect(await readStock(other)).toEqual([{ stock: 3 }])
  })

  test('gives the last use of a promo code to one of two orders', async () => {
    await insertPromoCode(app, { max_uses: 1 })

    const first = await createCart(full)
    const second = await createCart(other)
    const total = FULL_PRICE - Math.round(FULL_PRICE / 10)

    await applyCode(first)
    await applyCode(second)

    const results = await startWhileLocked(
      database,
      LOCK_PROMO_CODES,
      () => order(first, total),
      () => order(second, total),
    )

    expect(findRefusal(results)).toMatchObject(
      refusal('VALIDATION_FAILED', { expectedTotal: 'CHANGED' }),
    )
    expect(await countOrders()).toBe(1)
    expect(await selectRows(app, 'select uses from promo_codes')).toEqual([
      { uses: 1 },
    ])
  })

  test('does not order a cart it could not lock', async () => {
    const cookie = await createCart(full)
    const holder = await database.db.$client.connect()

    await holder.query('begin; select from carts for update')

    const reply = order(cookie, FULL_PRICE)

    await waitForLockWaits(database.db, 1)
    await holder.query(`
      with removed as (delete from carts returning token_hash),
      added as (insert into carts (token_hash) select token_hash from removed
        returning id)
      insert into cart_items (cart_id, size_id, quantity)
      select id, '${full}', 1 from added`)
    await holder.query('commit')

    holder.release()

    expect((await reply).body).toMatchObject(
      refusal('VALIDATION_FAILED', { cart: 'REQUIRED' }),
    )
    expect(await countOrders()).toBe(0)
  })

  test('reads nothing outside its transaction while it orders', async () => {
    await insertPromoCode(app, {})

    const cookie = await createCart(full)

    await applyCode(cookie)

    const pool = database.db.$client
    const held = await Promise.all(
      Array.from({ length: pool.options.max - 1 }, () => pool.connect()),
    )

    try {
      const total = FULL_PRICE - Math.round(FULL_PRICE / 10)

      const reply = await order(cookie, total, { password: 'secret123' })

      expect(reply.body).toMatchObject({ data: { createOrder: {} } })
    } finally {
      for (const client of held) client.release()
    }
  })
})
