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
import { CARD_PHOTOS_MAX } from '@/modules/catalog/products/catalog'
import { createTestApp, sendQuery } from '@tests/support/utils/app.utils'
import { CATALOG_SLUGS } from '@tests/support/utils/catalog.constants'
import { foundProducts } from '@tests/support/utils/catalog.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'
import {
  countQueries,
  createProduct,
  insertCategory,
  registerAdmin,
  removeProducts,
  setRole,
} from '@tests/support/utils/products.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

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

  afterAll(() => app.close())

  function list(input: object = {}): Promise<unknown> {
    return sendQuery(app, CATALOG_SLUGS, { input })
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

  test('gives an empty list of an empty shop', async () => {
    expect(await list()).toEqual(foundProducts())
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

    expect(await list()).toEqual(foundProducts('second'))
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

    expect(await list({ sort })).toEqual(foundProducts(...slugs))
  })

  test.each([
    ['NEWEST', ['first', 'second']],
    ['OLDEST', ['second', 'first']],
    ['RATING_DESC', ['first', 'second']],
  ])('dates a product by its publication, %s', async (sort, slugs) => {
    await create('first')
    await create('second')

    await change("published_at = now() + interval '1 hour'", 'first')

    expect(await list({ sort })).toEqual(foundProducts(...slugs))
    expect(await list({ sort: null })).toEqual(foundProducts('first', 'second'))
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

      await database.db.$client.query(
        'update products set published_at = now()',
      )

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

    const countForOne = await countQueries(app, () =>
      sendQuery(app, PRODUCT_CARD),
    )

    for (let number = 0; number < 19; number += 1) {
      await create(`shoe-${number}`)
    }

    expect(countForOne).toBeGreaterThan(0)
    expect(await countQueries(app, () => sendQuery(app, PRODUCT_CARD))).toBe(
      countForOne,
    )
  })
})
