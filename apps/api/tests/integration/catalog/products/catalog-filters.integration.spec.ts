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
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const FILTERS = `{
  productFilters {
    categories { slug }
    genders sizes colors materials minPrice maxPrice
  }
}`

describe('values of the catalog filters', () => {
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

  test('gives nothing for an empty shop', async () => {
    expect(await sendQuery(app, FILTERS)).toEqual({
      data: {
        productFilters: {
          categories: [],
          genders: [],
          sizes: [],
          colors: [],
          materials: [],
          minPrice: null,
          maxPrice: null,
        },
      },
    })
  })

  test('gives anyone the values of the products on sale', async () => {
    const bootsId = await insertCategory(app, 'Boots', 'boots')

    const socksId = await insertCategory(app, 'Socks', 'socks')

    await createProduct(app, cookie, categoryId, {
      slug: 'first',
      price: 500,
      oldPrice: null,
    })
    await createProduct(app, cookie, bootsId, {
      slug: 'second',
      price: 100,
      oldPrice: null,
      material: 'LEATHER',
      colors: [{ name: 'black', hex: '#111111', sizes: [42, 38.5, 44] }],
    })
    await createProduct(app, cookie, categoryId, {
      slug: 'third',
      price: 200,
      oldPrice: null,
      material: null,
      colors: [{ name: 'Azure', hex: '#007fff', sizes: [39] }],
    })
    await createProduct(app, cookie, socksId, {
      slug: 'withdrawn',
      gender: 'KIDS',
      price: 900,
      oldPrice: null,
      material: 'Suede',
      colors: [{ name: 'Red', hex: '#ff0000', sizes: [45] }],
    })

    await database.db.$client.query(
      'update product_sizes set stock = 1 where size <> 44',
    )
    await database.db.$client.query(
      "update products set is_withdrawn = true where slug = 'withdrawn'",
    )

    expect(await sendQuery(app, FILTERS)).toEqual({
      data: {
        productFilters: {
          categories: [{ slug: 'boots' }, { slug: 'sneakers' }],
          genders: ['MEN'],
          sizes: [38.5, 39, 42, 42.5, 43],
          colors: ['Azure', expect.stringMatching(/^black$/i), 'White'],
          materials: [expect.stringMatching(/^leather$/i)],
          minPrice: 100,
          maxPrice: 500,
        },
      },
    })
  })

  test.each([
    [['UNISEX'], ['MEN', 'WOMEN']],
    [['KIDS'], ['KIDS']],
    [
      ['KIDS', 'WOMEN'],
      ['WOMEN', 'KIDS'],
    ],
    [
      ['UNISEX', 'KIDS', 'MEN'],
      ['MEN', 'WOMEN', 'KIDS'],
    ],
  ])(
    'offers for the products of %j the genders %j',
    async (stored, genders) => {
      for (const gender of stored) {
        await createProduct(app, cookie, categoryId, {
          slug: gender.toLowerCase(),
          gender,
        })
      }

      expect(await sendQuery(app, FILTERS)).toHaveProperty(
        'data.productFilters.genders',
        genders,
      )
    },
  )
})
