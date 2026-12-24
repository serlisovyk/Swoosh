import type { INestApplication } from '@nestjs/common'
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { DatabaseService } from '@/common/database'
import { askAs } from '@tests/support/utils/account.utils'
import { createTestApp } from '@tests/support/utils/app.utils'
import {
  resetDatabase,
  waitForLockWaits,
} from '@tests/support/utils/database.utils'
import {
  UNKNOWN_ID,
  UPDATE_PRODUCT,
} from '@tests/support/utils/products.constants'
import {
  createProduct,
  findId,
  insertCategory,
  registerAdmin,
  removeProducts,
  setRole,
} from '@tests/support/utils/products.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const CHANGE_STOCK = `mutation ($input: StockInput!) {
  changeStock(input: $input) { id size stock }
}`

const WHITE_SIZES = Array.from({ length: 30 }, (_, index) => 15 + index)

const COLORS = [
  { name: 'White', hex: '#ffffff', sizes: WHITE_SIZES },
  { name: 'Black', hex: '#000000', sizes: [45] },
]

function refusal(extensions: object): object {
  return { data: null, errors: [{ extensions }] }
}

describe('change of a stock', () => {
  let app: INestApplication
  let database: DatabaseService
  let cookie: string
  let productId: string
  let id: string
  let whiteIds: string[]

  beforeAll(async () => {
    app = await createTestApp()
    database = app.get(DatabaseService)

    await resetDatabase(database)

    cookie = await registerAdmin(app)

    jest.restoreAllMocks()

    acceptEveryCall()
  })

  beforeEach(async () => {
    await removeProducts(app)
    await setRole(app, 'ADMIN')

    const categoryId = await insertCategory(app, 'Sneakers', 'sneakers')

    productId = await createProduct(app, cookie, categoryId, {
      colors: COLORS,
    })

    id = await findId(app, 'select id from product_sizes where size = $1', 45)
    whiteIds = await findWhiteIds()
  })

  afterAll(async () => {
    await app.close()
  })

  async function findWhiteIds(): Promise<string[]> {
    const { rows } = await database.db.$client.query<{ id: string }>(
      'select id from product_sizes where size < 45 order by size',
    )

    return rows.map((row) => row.id)
  }

  function changeAll(changes: object[], as = cookie): Promise<unknown> {
    return askAs(app, as, CHANGE_STOCK, { input: { changes } })
  }

  function change(amount: unknown, as = cookie): Promise<unknown> {
    return changeAll([{ sizeId: id, change: amount }], as)
  }

  function changeEach(): Promise<unknown> {
    return changeAll(whiteIds.map((sizeId) => ({ sizeId, change: 1 })))
  }

  function removeEach(): Promise<unknown> {
    const input = { colors: [{ name: 'Red', hex: '#ff0000', sizes: [42] }] }

    return askAs(app, cookie, UPDATE_PRODUCT, { id: productId, input })
  }

  async function findStocks(): Promise<number[]> {
    const { rows } = await database.db.$client.query<{ stock: number }>(
      'select stock from product_sizes order by size',
    )

    return rows.map((row) => row.stock)
  }

  async function findStock(): Promise<number | undefined> {
    const { rows } = await database.db.$client.query<{ stock: number }>(
      'select stock from product_sizes where size = 45',
    )

    return rows[0]?.stock
  }

  test('adds to the stock and takes off it', async () => {
    expect(await change(5)).toEqual({
      data: { changeStock: [{ id, size: 45, stock: 5 }] },
    })
    expect(await change(-5)).toEqual({
      data: { changeStock: [{ id, size: 45, stock: 0 }] },
    })
  })

  test.each([
    ['below zero', -3, 2],
    ['that is too large', 100_001, 200_000],
    ['that is too large to take', -100_001, 200_000],
  ])('refuses a change %s', async (_, amount, stock) => {
    await database.db.$client.query('update product_sizes set stock = $1', [
      stock,
    ])

    expect(await change(amount)).toMatchObject(
      refusal({
        code: 'VALIDATION_FAILED',
        fields: { 'changes.0.change': 'INVALID' },
      }),
    )
    expect(await findStock()).toBe(stock)
  })

  test('counts every change that comes at once', async () => {
    await Promise.all([change(3), change(4), change(5)])

    expect(await findStock()).toBe(12)
  })

  test('takes the last pair only once', async () => {
    await change(1)

    const answers = await Promise.all([change(-1), change(-1)])

    expect(JSON.stringify(answers)).toContain(
      '"fields":{"changes.0.change":"INVALID"}',
    )
    expect(await findStock()).toBe(0)
  })

  test('stores a delivery of thirty sizes and answers in its order', async () => {
    const changes = whiteIds
      .map((sizeId, index) => ({ sizeId, change: index + 1 }))
      .toReversed()

    const sizes = changes.map(({ sizeId, change: stock }) => ({
      id: sizeId,
      size: 14 + stock,
      stock,
    }))

    expect(await changeAll(changes)).toEqual({ data: { changeStock: sizes } })
    expect(await findStocks()).toEqual([
      ...WHITE_SIZES.map((size) => size - 14),
      0,
    ])
  })

  test('stores nothing and names every wrong line', async () => {
    await change(5)

    const changes = [
      { sizeId: id, change: -5 },
      { sizeId: UNKNOWN_ID, change: 1 },
      { sizeId: whiteIds[0], change: 7 },
      { sizeId: whiteIds[1], change: -1 },
    ]

    expect(await changeAll(changes)).toMatchObject(
      refusal({
        code: 'VALIDATION_FAILED',
        fields: {
          'changes.1.sizeId': 'INVALID',
          'changes.3.change': 'INVALID',
        },
      }),
    )
    expect(await findStocks()).toEqual([...WHITE_SIZES.map(() => 0), 5])
  })

  test('refuses a list that is empty, too long or repeats a size', async () => {
    const line = { sizeId: id, change: 1 }
    const tooLong = Array.from({ length: 501 }, () => line)

    const answers = [
      await changeAll([]),
      await changeAll(tooLong),
      await changeAll([line, line]),
    ]

    expect(answers).toMatchObject([
      refusal({ fields: { changes: 'TOO_SHORT' } }),
      refusal({ fields: { changes: 'TOO_LONG' } }),
      refusal({ fields: { changes: 'INVALID' } }),
    ])
    expect(await findStock()).toBe(0)
  })

  test('counts lists of opposite orders that come at once', async () => {
    const changes = whiteIds.map((sizeId) => ({ sizeId, change: 1 }))
    const opposite = changes.toReversed()

    const lists = Array.from({ length: 10 }, (_, index) =>
      index % 2 === 0 ? changes : opposite,
    )

    await Promise.all(lists.map((list) => changeAll(list)))

    expect(await findStocks()).toEqual([...WHITE_SIZES.map(() => 10), 0])
  })

  test.each([
    ['a list', changeEach],
    ['an edit that removes sizes', removeEach],
  ])('locks the sizes in the order of their ids: %s', async (_, write) => {
    const firstId = await findId(
      app,
      'select id from product_sizes where size < $1 order by id limit 1',
      45,
    )

    await database.db.$client.query('delete from product_sizes where id = $1', [
      id,
    ])

    const holder = await database.db.$client.connect()

    await holder.query('begin')
    await holder.query('select from product_sizes where id = $1 for update', [
      firstId,
    ])

    const answer = write()

    try {
      await waitForLockWaits(database.db, 1)

      await holder.query(
        'select from product_sizes where id <> $1 for update nowait',
        [firstId],
      )
    } finally {
      await holder.query('rollback')

      holder.release()
    }

    expect(await answer).not.toHaveProperty('errors')
  })

  test('does not wait for a cart that takes the size', async () => {
    const holder = await database.db.$client.connect()

    await holder.query('begin')
    await holder.query('select from product_sizes for key share')

    try {
      expect(await change(5)).not.toHaveProperty('errors')
    } finally {
      await holder.query('rollback')

      holder.release()
    }
  })

  test.each([
    ['a guest', '', 'UNAUTHORIZED'],
    ['a user', 'USER', 'FORBIDDEN'],
    ['a manager', 'MANAGER', 'FORBIDDEN'],
  ])('does not let %s change a stock', async (_, role, code) => {
    if (role) await setRole(app, role)

    expect(await change(1, role ? cookie : '')).toMatchObject(refusal({ code }))
    expect(await findStock()).toBe(0)
  })
})
