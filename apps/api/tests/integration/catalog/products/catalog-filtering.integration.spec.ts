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
import { CATALOG_SLUGS } from '@tests/support/utils/catalog.constants'
import { foundProducts } from '@tests/support/utils/catalog.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'
import { UNKNOWN_ID } from '@tests/support/utils/products.constants'
import {
  createProduct,
  insertCategory,
  registerAdmin,
  removeProducts,
  setRole,
} from '@tests/support/utils/products.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

describe('filtering of the catalog', () => {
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
    await setRole(app, 'ADMIN')

    categoryId = await insertCategory(app, 'Sneakers', 'sneakers')
  })

  afterAll(() => app.close())

  function list(input: object = {}): Promise<unknown> {
    return sendQuery(app, CATALOG_SLUGS, { input })
  }

  async function create(slug: string, changes: object = {}): Promise<string> {
    return createProduct(app, cookie, categoryId, { slug, ...changes })
  }

  async function fillStock(slug: string, color: string, size: number) {
    await database.db.$client.query(
      `update product_sizes set stock = 1
       from product_colors, products
       where color_id = product_colors.id and product_id = products.id
         and slug = $1 and product_colors.name = $2 and size = $3`,
      [slug, color, size],
    )
  }

  test.each([
    [{ isHit: true }, ['first']],
    [{ isHit: false }, ['second']],
    [{ isNew: true }, ['second']],
    [{ isNew: false }, ['first']],
    [{ hasDiscount: true }, ['first']],
    [{ hasDiscount: false }, ['second']],
    [{ minPrice: 200 }, ['second']],
    [{ maxPrice: 100 }, ['first']],
    [{ minPrice: 100, maxPrice: 200 }, ['second', 'first']],
    [{ minPrice: 201, maxPrice: 100 }, []],
    [{ materials: ['lEATHER'] }, ['first']],
    [{ materials: ['Leather', 'suede'] }, ['second', 'first']],
    [{ materials: ['Lea'] }, []],
    [{ colors: ['bLACK'] }, ['first']],
    [{ colors: ['black', 'Red'] }, ['second', 'first']],
    [{ colors: ['white'] }, ['first']],
    [{ isHit: true, materials: ['suede'] }, []],
    [
      {
        categoryIds: [],
        genders: [],
        sizes: [],
        colors: [],
        materials: [],
        minPrice: null,
        maxPrice: null,
        isHit: null,
        isNew: null,
        hasDiscount: null,
      },
      ['second', 'first'],
    ],
  ])('filters by %j', async (input, slugs) => {
    await create('first', { price: 100, oldPrice: 150 })
    await create('second', {
      price: 200,
      oldPrice: null,
      material: 'Suede',
      isHit: false,
      isNew: true,
      colors: [{ name: 'Red', hex: '#ff0000', sizes: [44] }],
    })

    expect(await list(input)).toEqual(foundProducts(...slugs))
  })

  test.each([
    [['MEN'], ['unisex', 'men']],
    [['WOMEN'], ['unisex', 'women']],
    [['KIDS'], ['kids']],
    [['UNISEX'], ['unisex']],
    [
      ['MEN', 'KIDS'],
      ['unisex', 'kids', 'men'],
    ],
    [
      ['MEN', 'WOMEN'],
      ['unisex', 'women', 'men'],
    ],
  ])('filters by the genders %j', async (genders, slugs) => {
    await create('men', { gender: 'MEN' })
    await create('women', { gender: 'WOMEN' })
    await create('kids', { gender: 'KIDS' })
    await create('unisex', { gender: 'UNISEX' })

    expect(await list({ genders })).toEqual(foundProducts(...slugs))
  })

  test('refuses an unknown gender in the filter', async () => {
    expect(await list({ genders: ['BOYS'] })).toMatchObject({
      errors: [{ extensions: { code: 'BAD_REQUEST' } }],
    })
  })

  test('filters by any of the categories', async () => {
    const bootsId = await insertCategory(app, 'Boots', 'boots')
    const socksId = await insertCategory(app, 'Socks', 'socks')

    await create('sneaker')
    await create('boot', { categoryId: bootsId })
    await create('sock', { categoryId: socksId })

    expect(await list({ categoryIds: [categoryId, bootsId] })).toEqual(
      foundProducts('boot', 'sneaker'),
    )
  })

  test('filters by the sizes that are in stock', async () => {
    await create('first')
    await create('second')

    await fillStock('first', 'White', 43)
    await fillStock('first', 'White', 42.5)
    await fillStock('first', 'Black', 42)

    expect(await list({ sizes: [42, 42.5, 43] })).toEqual(
      foundProducts('first'),
    )
    expect(await list({ sizes: [44, 42.5] })).toEqual(foundProducts('first'))
    expect(await list({ sizes: [44] })).toEqual(foundProducts())
  })

  test('wants the color and the size of one pair in stock', async () => {
    await create('first')
    await create('second')

    await fillStock('first', 'White', 43)
    await fillStock('second', 'Black', 42)

    expect(await list({ colors: ['black'], sizes: [42, 43] })).toEqual(
      foundProducts('second'),
    )
    expect(await list({ colors: ['black'], sizes: [43] })).toEqual(
      foundProducts(),
    )
  })

  test('counts the filtered products on every page', async () => {
    await create('first')
    await create('second')
    await create('third', { isHit: false })

    expect(await list({ isHit: true, page: 2, pageSize: 1 })).toEqual({
      data: { products: { total: 2, items: [{ slug: 'first' }] } },
    })
  })

  test.each([
    [{ pageSize: 101 }, { pageSize: 'INVALID' }],
    [{ page: 0 }, { page: 'INVALID' }],
    [{ categoryIds: ['sneakers'] }, { categoryIds: 'INVALID' }],
    [{ categoryIds: Array(51).fill(UNKNOWN_ID) }, { categoryIds: 'TOO_LONG' }],
    [{ genders: Array(51).fill('MEN') }, { genders: 'TOO_LONG' }],
    [{ sizes: Array(51).fill(42) }, { sizes: 'TOO_LONG' }],
    [{ sizes: [42, 14.5] }, { sizes: 'INVALID' }],
    [{ sizes: [42, 60.5] }, { sizes: 'INVALID' }],
    [{ colors: Array(51).fill('Red') }, { colors: 'TOO_LONG' }],
    [{ materials: Array(51).fill('Suede') }, { materials: 'TOO_LONG' }],
    [{ colors: ['a'.repeat(101)] }, { colors: 'TOO_LONG' }],
    [{ materials: ['a'.repeat(101)] }, { materials: 'TOO_LONG' }],
    [{ minPrice: -1 }, { minPrice: 'INVALID' }],
    [{ maxPrice: 100_000_001 }, { maxPrice: 'INVALID' }],
  ])('refuses %j', async (input, fields) => {
    expect(await list(input)).toMatchObject({
      errors: [{ extensions: { code: 'VALIDATION_FAILED', fields } }],
    })
  })
})
