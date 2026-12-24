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
import { askAs } from '@tests/support/utils/account.utils'
import { createTestApp } from '@tests/support/utils/app.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'
import {
  createProduct,
  insertCategory,
  registerAdmin,
  removeProducts,
  setRole,
} from '@tests/support/utils/products.utils'

const ADMIN_PRODUCTS = `query ($input: AdminProductsInput!) {
  adminProducts(input: $input) {
    total
    items {
      slug
      isWithdrawn
      discountPercent
      category { name }
      colors { name sizes { size stock } }
    }
  }
}`

describe('list of products for the administrator', () => {
  let app: INestApplication
  let database: DatabaseService
  let cookie: string
  let categoryId: string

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

    categoryId = await insertCategory(app, 'Sneakers', 'sneakers')
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  afterAll(async () => {
    await app.close()
  })

  function list(input: object = {}, as = cookie): Promise<unknown> {
    return askAs(app, as, ADMIN_PRODUCTS, { input })
  }

  async function create(...slugs: string[]): Promise<void> {
    for (const slug of slugs) {
      await createProduct(app, cookie, categoryId, { slug })
    }
  }

  async function countQueries(): Promise<number> {
    const query = jest.spyOn(database.db.$client, 'query')

    await list()

    const count = query.mock.calls.length

    query.mockRestore()

    return count
  }

  test('gives an empty list of an empty shop', async () => {
    expect(await list()).toEqual({
      data: { adminProducts: { total: 0, items: [] } },
    })
  })

  test('gives the newest first, the withdrawn ones too', async () => {
    await create('first', 'second')

    await database.db.$client.query(
      "update products set is_withdrawn = true where slug = 'first'",
    )

    expect(await list()).toMatchObject({
      data: {
        adminProducts: {
          total: 2,
          items: [
            { slug: 'second', isWithdrawn: false },
            {
              slug: 'first',
              isWithdrawn: true,
              discountPercent: 25,
              category: { name: 'Sneakers' },
              colors: [
                { name: 'Black', sizes: [{ size: 42, stock: 0 }] },
                { name: 'White' },
              ],
            },
          ],
        },
      },
    })
  })

  test('gives a page, and an empty one past the end', async () => {
    await create('first', 'second', 'third')

    expect(await list({ page: 2, pageSize: 2 })).toMatchObject({
      data: { adminProducts: { total: 3, items: [{ slug: 'first' }] } },
    })
    expect(await list({ page: 3, pageSize: 2 })).toEqual({
      data: { adminProducts: { total: 3, items: [] } },
    })
  })

  test('takes as many queries for 20 products as for one', async () => {
    await create('first')

    const countForOne = await countQueries()

    const otherId = await insertCategory(app, 'Boots', 'boots')
    const slugs = Array.from({ length: 19 }, (_, number) => `shoe-${number}`)

    await create(...slugs)

    await database.db.$client.query(
      "update products set category_id = $1 where slug like '%1%'",
      [otherId],
    )

    expect(await list()).toHaveProperty('data.adminProducts.items.length', 20)
    expect(countForOne).toBeGreaterThan(0)
    expect(await countQueries()).toBe(countForOne)
  })

  test.each([
    [{ pageSize: 101 }, { pageSize: 'INVALID' }],
    [{ page: 0 }, { page: 'INVALID' }],
  ])('refuses %j', async (input, fields) => {
    expect(await list(input)).toMatchObject({
      errors: [{ extensions: { code: 'VALIDATION_FAILED', fields } }],
    })
  })

  test.each([
    ['a guest', '', 'UNAUTHORIZED'],
    ['a user', 'USER', 'FORBIDDEN'],
    ['a manager', 'MANAGER', 'FORBIDDEN'],
  ])('does not show the list to %s', async (_, role, code) => {
    if (role) await setRole(app, role)

    expect(await list({}, role ? cookie : '')).toMatchObject({
      errors: [{ extensions: { code } }],
    })
  })
})
