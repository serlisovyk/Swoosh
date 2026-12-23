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
import { askAs } from '@/tests/utils/account.utils'
import { createTestApp } from '@/tests/utils/app.utils'
import { resetDatabase } from '@/tests/utils/database.utils'
import { UNKNOWN_ID } from '@/tests/utils/products.constants'
import {
  createProduct,
  findId,
  insertCategory,
  registerAdmin,
  removeProducts,
  setRole,
} from '@/tests/utils/products.utils'

const CHANGE_STOCK = `mutation ($id: ID!, $input: StockInput!) {
  changeStock(id: $id, input: $input) { id size stock }
}`

function refusal(extensions: object): object {
  return { data: null, errors: [{ extensions }] }
}

describe('change of a stock', () => {
  let app: INestApplication
  let database: DatabaseService
  let cookie: string
  let id: string

  beforeAll(async () => {
    app = await createTestApp()
    database = app.get(DatabaseService)

    await resetDatabase(database)

    cookie = await registerAdmin(app)

    jest.restoreAllMocks()
  })

  beforeEach(async () => {
    await removeProducts(app)
    await setRole(app, 'ADMIN')

    const categoryId = await insertCategory(app, 'Sneakers', 'sneakers')

    await createProduct(app, cookie, categoryId)

    id = await findId(app, 'select id from product_sizes where size = $1', 42)
  })

  afterAll(async () => {
    await app.close()
  })

  function change(amount: unknown, as = cookie): Promise<unknown> {
    return askAs(app, as, CHANGE_STOCK, { id, input: { change: amount } })
  }

  async function findStock(): Promise<number | undefined> {
    const { rows } = await database.db.$client.query<{ stock: number }>(
      'select stock from product_sizes where size = 42',
    )

    return rows[0]?.stock
  }

  test('adds to the stock and takes off it', async () => {
    expect(await change(5)).toEqual({
      data: { changeStock: { id, size: 42, stock: 5 } },
    })
    expect(await change(-5)).toEqual({
      data: { changeStock: { id, size: 42, stock: 0 } },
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
      refusal({ code: 'VALIDATION_FAILED', fields: { change: 'INVALID' } }),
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

    expect(JSON.stringify(answers)).toContain('"fields":{"change":"INVALID"}')
    expect(await findStock()).toBe(0)
  })

  test('says that there is no size to be changed', async () => {
    id = UNKNOWN_ID

    expect(await change(1)).toMatchObject(refusal({ code: 'NOT_FOUND' }))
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
