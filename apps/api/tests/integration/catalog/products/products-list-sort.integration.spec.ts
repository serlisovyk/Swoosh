import type { INestApplication } from '@nestjs/common'
import {
  afterAll,
  beforeAll,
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
} from '@tests/support/utils/products.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const ADMIN_PRODUCTS = `query ($input: AdminProductsInput!) {
  adminProducts(input: $input) {
    total
    items { slug }
  }
}`

const SHOES = [
  { slug: 'first', name: 'cherry', price: 100, stock: 5 },
  { slug: 'second', name: 'Banana split', price: 200, stock: 0 },
  { slug: 'third', name: 'apple', price: 200, stock: 5 },
  { slug: 'fourth', name: 'banana', price: 300, stock: 0 },
  { slug: 'fifth', name: 'Cherry', price: 100, stock: 9 },
]

function found(total: number, ...slugs: string[]): object {
  return {
    data: {
      adminProducts: { total, items: slugs.map((slug) => ({ slug })) },
    },
  }
}

describe('order of the list of products', () => {
  let app: INestApplication
  let database: DatabaseService
  let cookie: string

  beforeAll(async () => {
    app = await createTestApp()
    database = app.get(DatabaseService)

    await resetDatabase(database)

    cookie = await registerAdmin(app)

    jest.restoreAllMocks()

    acceptEveryCall()

    const categoryId = await insertCategory(app, 'Sneakers', 'sneakers')

    for (const { stock, ...shoe } of SHOES) {
      const changes = { ...shoe, oldPrice: null }

      const id = await createProduct(app, cookie, categoryId, changes)

      await database.db.$client.query(
        `update product_sizes set stock = $2 where size = 42 and color_id in
           (select id from product_colors where product_id = $1)`,
        [id, stock],
      )
    }
  })

  afterAll(() => app.close())

  function list(input: object): Promise<unknown> {
    return askAs(app, cookie, ADMIN_PRODUCTS, { input })
  }

  test.each([
    ['NAME_ASC', ['third', 'fourth', 'second', 'fifth', 'first']],
    ['NAME_DESC', ['fifth', 'first', 'second', 'fourth', 'third']],
    ['PRICE_ASC', ['fifth', 'first', 'third', 'second', 'fourth']],
    ['PRICE_DESC', ['fourth', 'third', 'second', 'fifth', 'first']],
    ['STOCK_ASC', ['fourth', 'second', 'third', 'first', 'fifth']],
    ['STOCK_DESC', ['fifth', 'third', 'first', 'fourth', 'second']],
    [null, ['fifth', 'fourth', 'third', 'second', 'first']],
  ])('puts in the order %s over the pages', async (sort, slugs) => {
    expect(await list({ sort })).toEqual(found(5, ...slugs))

    for (const [index, start] of [0, 2, 4].entries()) {
      const page = await list({ sort, page: index + 1, pageSize: 2 })

      expect(page).toEqual(found(5, ...slugs.slice(start, start + 2)))
    }
  })

  test('puts the most alike name first with a search', async () => {
    expect(await list({ search: 'banana split' })).toEqual(
      found(2, 'second', 'fourth'),
    )
  })

  test('puts the newest first among equally alike names', async () => {
    expect(await list({ search: 'cherry' })).toEqual(found(2, 'fifth', 'first'))
  })

  test('keeps a chosen order over likeness', async () => {
    expect(await list({ search: 'banana split', sort: 'PRICE_DESC' })).toEqual(
      found(2, 'fourth', 'second'),
    )
  })

  test('refuses an unknown order', async () => {
    expect(await list({ sort: 'NEWEST' })).toMatchObject({
      errors: [{ extensions: { code: 'BAD_REQUEST' } }],
    })
  })
})
