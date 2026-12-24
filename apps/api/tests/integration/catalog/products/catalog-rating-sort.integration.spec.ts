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
import { createTestApp, sendQuery } from '@tests/support/utils/app.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'
import {
  createProduct,
  insertCategory,
  registerAdmin,
  removeProducts,
} from '@tests/support/utils/products.utils'
import { insertReviews } from '@tests/support/utils/ratings.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const PRODUCTS = `query ($input: ProductsInput!) {
  products(input: $input) {
    total
    items { slug }
  }
}`

function found(slugs: string[], total = slugs.length): object {
  return {
    data: { products: { total, items: slugs.map((slug) => ({ slug })) } },
  }
}

describe('catalog by rating', () => {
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
    acceptEveryCall()

    await removeProducts(app)

    categoryId = await insertCategory(app, 'Sneakers', 'sneakers')
  })

  afterAll(async () => {
    await app.close()
  })

  function list(input: object = {}): Promise<unknown> {
    const sorted = { sort: 'RATING_DESC', ...input }

    return sendQuery(app, PRODUCTS, { input: sorted })
  }

  async function create(
    slug: string,
    ratings: number[] = [],
    changes: object = {},
  ): Promise<void> {
    const id = await createProduct(app, cookie, categoryId, {
      slug,
      ...changes,
    })

    await insertReviews(app, id, ratings)
  }

  test('puts the highest average first and no review last', async () => {
    await create('low', [1])
    await create('none')
    await create('high', [5, 4])
    await create('middle', [3])

    expect(await list()).toEqual(found(['high', 'middle', 'low', 'none']))
  })

  test('orders by the average that is not rounded', async () => {
    await create('higher', [...Array<number>(24).fill(5), 4])
    await create('lower', [...Array<number>(57).fill(5), 4, 4, 4])

    expect(await list()).toEqual(found(['higher', 'lower']))
  })

  test('puts one review of 5 above many with a lower average', async () => {
    await create('many', [...Array<number>(9).fill(5), 4])
    await create('one', [5])

    expect(await list()).toEqual(found(['one', 'many']))
  })

  test('puts the more reviewed, then the newest of equals first', async () => {
    await create('older', [4])
    await create('reviewed', [4, 4])
    await create('newer', [4])

    expect(await list()).toEqual(found(['reviewed', 'newer', 'older']))
  })

  test('orders the products without a review by age', async () => {
    await create('older')
    await create('newer')

    expect(await list()).toEqual(found(['newer', 'older']))
  })

  test('takes no account of a review that is not published', async () => {
    await create('published', [3])

    const id = await createProduct(app, cookie, categoryId, {
      slug: 'waiting',
    })

    await insertReviews(app, id, [5], 'PENDING')

    expect(await list()).toEqual(found(['published', 'waiting']))
  })

  test('cuts the order into pages that do not overlap', async () => {
    await create('first', [5])
    await create('second', [4])
    await create('third')
    await create('fourth')

    expect(await list({ pageSize: 2 })).toEqual(found(['first', 'second'], 4))
    expect(await list({ pageSize: 2, page: 2 })).toEqual(
      found(['fourth', 'third'], 4),
    )
    expect(await list({ pageSize: 2, page: 3 })).toEqual(found([], 4))
  })

  test('works together with the filters', async () => {
    await create('cheap-low', [2], { price: 100, oldPrice: null })
    await create('cheap-high', [5], { price: 100, oldPrice: null })
    await create('dear', [5])
    await create('cheap-none', [], { price: 100, oldPrice: null })

    expect(
      await list({
        maxPrice: 100,
        categoryIds: [categoryId],
        colors: ['white'],
        materials: ['leather'],
        isHit: true,
        isNew: false,
        hasDiscount: false,
      }),
    ).toEqual(found(['cheap-high', 'cheap-low', 'cheap-none']))
  })

  test('wins over the likeness of a search', async () => {
    await create('exact', [3], { name: 'Samba' })
    await create('longer', [5], { name: 'Samba Vegan Classic' })
    await create('other', [5], { name: 'Gazelle' })

    expect(await list({ search: 'Samba' })).toEqual(found(['longer', 'exact']))
  })

  test('takes as many queries for 20 products as for one', async () => {
    await create('first', [5])

    const countForOne = await countQueries()

    for (let number = 0; number < 19; number += 1) {
      await create(`shoe-${number}`, [4])
    }

    expect(countForOne).toBeGreaterThan(0)
    expect(await countQueries()).toBe(countForOne)
  })

  async function countQueries(): Promise<number> {
    const query = jest.spyOn(database.db.$client, 'query')

    await list()

    const count = query.mock.calls.length

    query.mockRestore()

    return count
  }
})
