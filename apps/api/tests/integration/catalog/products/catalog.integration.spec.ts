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
import { CARD_PHOTOS_MAX } from '@/modules/catalog/products/catalog/catalog.constants'
import { createTestApp, sendQuery } from '@tests/support/utils/app.utils'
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

const PRODUCTS = `query ($input: ProductsInput!) {
  products(input: $input) {
    total
    items { slug }
  }
}`

const PRODUCT_CARD = `{
  products(input: {}) {
    items {
      id name slug price oldPrice discountPercent gender isHit isNew isInStock
      category { name slug }
      colors { name hex }
      photos { alt sizes { url width height } }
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
    acceptEveryCall()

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

  async function fillStock(slug: string, color: string, size: number) {
    await database.db.$client.query(
      `update product_sizes set stock = 1
       from product_colors, products
       where color_id = product_colors.id and product_id = products.id
         and slug = $1 and product_colors.name = $2 and size = $3`,
      [slug, color, size],
    )
  }

  async function addPhoto(
    productId: string,
    position: number,
    alt: string,
    state: string,
  ): Promise<string> {
    const sizes = [{ targetWidth: 360, width: 360, height: 180 }]

    const { rows } = await database.db.$client.query<{ id: string }>(
      `with file as (
         insert into files (key, content_type, size)
         values ('files/photo', 'image/png', 1) returning id
       )
       insert into product_photos (product_id, file_id, alt, position, state, sizes)
       select $1, id, $2, $3, $4, $5 from file returning id`,
      [productId, alt, position, state, JSON.stringify(sizes)],
    )

    return rows[0]?.id ?? ''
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
              gender: 'MEN',
              isHit: true,
              isNew: false,
              isInStock: false,
              category: { name: 'Sneakers', slug: 'sneakers' },
              colors: [
                { name: 'Black', hex: '#000000' },
                { name: 'White', hex: '#ffffff' },
              ],
              photos: [],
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

  test('gives the ready photos of each product in their order', async () => {
    const first = await create('first')
    const second = await create('second')

    await addPhoto(first, 2, 'From behind', 'READY')
    await addPhoto(first, 0, 'Not made yet', 'PENDING')
    await addPhoto(first, 3, 'From above', 'READY')

    const photoId = await addPhoto(first, 1, 'From the side', 'READY')

    await addPhoto(second, 0, 'Broken', 'FAILED')

    expect(await sendQuery(app, PRODUCT_CARD)).toMatchObject({
      data: {
        products: {
          items: [
            { slug: 'second', photos: [] },
            {
              slug: 'first',
              photos: [
                {
                  alt: 'From the side',
                  sizes: [
                    {
                      url: expect.stringContaining(`${photoId}-360.webp`),
                      width: 360,
                      height: 180,
                    },
                  ],
                },
                { alt: 'From behind' },
                { alt: 'From above' },
              ],
            },
          ],
        },
      },
    })
  })

  test('gives at most as many photos as a card holds', async () => {
    const id = await create('first')

    const alts = ['One', 'Two', 'Three', 'Four', 'Five', 'Six']

    for (const [position, alt] of alts.entries()) {
      await addPhoto(id, position, alt, 'READY')
    }

    const shown = alts.slice(0, CARD_PHOTOS_MAX).map((alt) => ({ alt }))

    expect(await sendQuery(app, PRODUCT_CARD)).toMatchObject({
      data: { products: { items: [{ photos: shown }] } },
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

    expect(await list(input)).toEqual(found(...slugs))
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

    expect(await list({ genders })).toEqual(found(...slugs))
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
      found('boot', 'sneaker'),
    )
  })

  test('filters by the sizes that are in stock', async () => {
    await create('first')
    await create('second')

    await fillStock('first', 'White', 43)
    await fillStock('first', 'White', 42.5)
    await fillStock('first', 'Black', 42)

    expect(await list({ sizes: [42, 42.5, 43] })).toEqual(found('first'))
    expect(await list({ sizes: [44, 42.5] })).toEqual(found('first'))
    expect(await list({ sizes: [44] })).toEqual(found())
  })

  test('wants the color and the size of one pair in stock', async () => {
    await create('first')
    await create('second')

    await fillStock('first', 'White', 43)
    await fillStock('second', 'Black', 42)

    expect(await list({ colors: ['black'], sizes: [42, 43] })).toEqual(
      found('second'),
    )
    expect(await list({ colors: ['black'], sizes: [43] })).toEqual(found())
  })

  test('counts the filtered products on every page', async () => {
    await create('first')
    await create('second')
    await create('third', { isHit: false })

    expect(await list({ isHit: true, page: 2, pageSize: 1 })).toEqual({
      data: { products: { total: 2, items: [{ slug: 'first' }] } },
    })
  })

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
    [{ categoryIds: ['sneakers'] }, { categoryIds: 'INVALID' }],
    [{ categoryIds: Array(51).fill(UNKNOWN_ID) }, { categoryIds: 'TOO_LONG' }],
    [{ genders: Array(51).fill('MEN') }, { genders: 'TOO_LONG' }],
    [{ sizes: Array(51).fill(42) }, { sizes: 'TOO_LONG' }],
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
