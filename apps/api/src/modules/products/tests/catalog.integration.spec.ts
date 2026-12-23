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
import { createTestApp, sendQuery } from '@/tests/utils/app.utils'
import { resetDatabase } from '@/tests/utils/database.utils'
import {
  createProduct,
  insertCategory,
  registerAdmin,
  removeProducts,
  setRole,
} from '@/tests/utils/products.utils'

const PRODUCTS = `query ($input: ProductsInput!) {
  products(input: $input) {
    total
    items { slug }
  }
}`

const PRODUCT_CARD = `{
  products(input: {}) {
    items {
      id name slug price oldPrice discountPercent isHit isNew isInStock
      category { name slug }
      colors { name hex }
    }
  }
}`

function found(...slugs: string[]): object {
  return {
    data: {
      products: {
        total: slugs.length,
        items: slugs.map((slug) => ({ slug })),
      },
    },
  }
}

describe('catalog', () => {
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

  afterAll(async () => {
    await app.close()
  })

  function list(input: object = {}): Promise<unknown> {
    return sendQuery(app, PRODUCTS, { input })
  }

  async function create(slug: string, changes: object = {}): Promise<string> {
    return createProduct(app, cookie, categoryId, { slug, ...changes })
  }

  async function change(assignment: string, slug: string): Promise<void> {
    await database.db.$client.query(
      `update products set ${assignment} where slug = $1`,
      [slug],
    )
  }

  async function countQueries(): Promise<number> {
    const query = jest.spyOn(database.db.$client, 'query')

    await sendQuery(app, PRODUCT_CARD)

    const count = query.mock.calls.length

    query.mockRestore()

    return count
  }

  test('gives an empty list of an empty shop', async () => {
    expect(await list()).toEqual(found())
  })

  test('gives anyone the card of a product, also without stock', async () => {
    await create('air-max')

    expect(await sendQuery(app, PRODUCT_CARD)).toEqual({
      data: {
        products: {
          items: [
            {
              id: expect.any(String),
              name: 'Air Max',
              slug: 'air-max',
              price: 899_000,
              oldPrice: 1_199_000,
              discountPercent: 25,
              isHit: true,
              isNew: false,
              isInStock: false,
              category: { name: 'Sneakers', slug: 'sneakers' },
              colors: [
                { name: 'Black', hex: '#000000' },
                { name: 'White', hex: '#ffffff' },
              ],
            },
          ],
        },
      },
    })
  })

  test('says whether a card has anything in stock', async () => {
    const id = await create('first')

    await create('second')

    await database.db.$client.query(
      `update product_sizes set stock = 1
       where size = 42
         and color_id in (select id from product_colors where product_id = $1)`,
      [id],
    )

    expect(await sendQuery(app, PRODUCT_CARD)).toMatchObject({
      data: {
        products: {
          items: [
            { slug: 'second', isInStock: false },
            { slug: 'first', isInStock: true },
          ],
        },
      },
    })
  })

  test('leaves out a withdrawn product', async () => {
    await create('first')
    await create('second')

    await change('is_withdrawn = true', 'first')

    expect(await list()).toEqual(found('second'))
  })

  test.each([
    [undefined, ['third', 'second', 'first']],
    ['NEWEST', ['third', 'second', 'first']],
    ['OLDEST', ['first', 'second', 'third']],
    ['PRICE_ASC', ['second', 'third', 'first']],
    ['PRICE_DESC', ['first', 'third', 'second']],
  ])('sorts by %s', async (sort, slugs) => {
    await create('first', { price: 300, oldPrice: null })
    await create('second', { price: 100, oldPrice: null })
    await create('third', { price: 200, oldPrice: null })

    expect(await list({ sort })).toEqual(found(...slugs))
  })

  test.each([
    ['NEWEST', 'desc'],
    ['OLDEST', 'asc'],
    ['PRICE_ASC', 'asc'],
    ['PRICE_DESC', 'desc'],
  ])(
    'orders equal products by id on every page, %s',
    async (sort, direction) => {
      for (const slug of ['first', 'second', 'third', 'fourth', 'fifth']) {
        await create(slug)
      }

      await database.db.$client.query('update products set created_at = now()')

      const { rows } = await database.db.$client.query<{ slug: string }>(
        `select slug from products order by id ${direction}`,
      )

      const pages = await Promise.all(
        [1, 2, 3].map((page) => list({ sort, page, pageSize: 2 })),
      )

      const slugs = JSON.stringify(pages).match(/(?<="slug":")[a-z]+/g)

      expect(slugs).toEqual(rows.map(({ slug }) => slug))
    },
  )

  test('gives an empty page past the end', async () => {
    await create('first')

    expect(await list({ page: 2 })).toEqual({
      data: { products: { total: 1, items: [] } },
    })
  })

  test('takes as many queries for 20 products as for one', async () => {
    await create('first')

    const countForOne = await countQueries()

    for (let number = 0; number < 19; number += 1) {
      await create(`shoe-${number}`)
    }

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
})
