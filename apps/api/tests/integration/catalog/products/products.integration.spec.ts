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
import { createTestApp, sendQuery } from '@tests/support/utils/app.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'
import {
  AIR_MAX,
  CREATE_PRODUCT,
  PRODUCT,
  UNKNOWN_ID,
} from '@tests/support/utils/products.constants'
import {
  createProduct,
  insertCategory,
  registerAdmin,
  removeProducts,
  setRole,
} from '@tests/support/utils/products.utils'

function refusal(extensions: object): object {
  return { data: null, errors: [{ extensions }] }
}

function refusedFields(fields: object): object {
  return refusal({ code: 'VALIDATION_FAILED', fields })
}

const SAVED_AIR_MAX = {
  ...AIR_MAX,
  id: expect.any(String),
  discountPercent: 25,
  isWithdrawn: false,
  category: { name: 'Sneakers', slug: 'sneakers' },
  colors: [
    {
      id: expect.any(String),
      name: 'Black',
      hex: '#000000',
      sizes: [{ id: expect.any(String), size: 42, stock: 0 }],
    },
    {
      id: expect.any(String),
      name: 'White',
      hex: '#ffffff',
      sizes: [
        { id: expect.any(String), size: 42.5, stock: 0 },
        { id: expect.any(String), size: 43, stock: 0 },
      ],
    },
  ],
}

describe('products', () => {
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

  function create(changes: object = {}, as = cookie): Promise<unknown> {
    const input = { ...AIR_MAX, categoryId, ...changes }

    return askAs(app, as, CREATE_PRODUCT, { input })
  }

  async function countProducts(): Promise<number> {
    const { rows } = await database.db.$client.query('select from products')

    return rows.length
  }

  test('lets an administrator create a product', async () => {
    expect(await create()).toEqual({ data: { createProduct: SAVED_AIR_MAX } })
  })

  test.each(['WOMEN', 'KIDS', 'UNISEX'])(
    'takes the gender %s',
    async (gender) => {
      expect(await create({ gender })).toHaveProperty(
        'data.createProduct.gender',
        gender,
      )
    },
  )

  test.each([
    ['no gender', undefined],
    ['an unknown gender', 'BOYS'],
  ])('refuses a product with %s', async (_, gender) => {
    expect(await create({ gender })).toMatchObject({
      errors: [{ extensions: { code: 'BAD_REQUEST' } }],
    })
    expect(await countProducts()).toBe(0)
  })

  test('the database refuses a product without a gender', async () => {
    await expect(
      database.db.$client.query(
        `insert into products
           (name, slug, description, price, category_id, is_hit, is_new)
         values ('Air Max', 'air-max', 'Shoes', 100, $1, false, false)`,
        [categoryId],
      ),
    ).rejects.toMatchObject({ column: 'gender' })
  })

  test('takes a product without the values that may be left out', async () => {
    const body = await create({
      oldPrice: undefined,
      material: undefined,
      country: undefined,
      releaseYear: undefined,
    })

    expect(body).toHaveProperty('data.createProduct.oldPrice', null)
    expect(body).toHaveProperty('data.createProduct.material', null)
    expect(body).toHaveProperty('data.createProduct.country', null)
    expect(body).toHaveProperty('data.createProduct.releaseYear', null)
    expect(body).toHaveProperty('data.createProduct.discountPercent', 0)
  })

  test('cuts the spaces around a country', async () => {
    expect(await create({ country: ' Vietnam ' })).toHaveProperty(
      'data.createProduct.country',
      'Vietnam',
    )
  })

  test.each([1900, 2100])('takes the release year %s', async (releaseYear) => {
    expect(await create({ releaseYear })).toHaveProperty(
      'data.createProduct.releaseYear',
      releaseYear,
    )
  })

  test('gives a product by its slug to a guest', async () => {
    await create()

    expect(await sendQuery(app, PRODUCT, { slug: 'air-max' })).toEqual({
      data: { product: SAVED_AIR_MAX },
    })
  })

  test('shows a buyer which sizes are in stock', async () => {
    await createProduct(app, cookie, categoryId)

    await database.db.$client.query(
      'update product_sizes set stock = 3 where size = 42.5',
    )

    const body = await sendQuery(app, PRODUCT, { slug: 'air-max' })

    expect(body).toHaveProperty('data.product.colors.1.sizes.0.stock', 3)
    expect(body).toHaveProperty('data.product.colors.1.sizes.1.stock', 0)
  })

  test('says that there is no product with a slug', async () => {
    expect(await sendQuery(app, PRODUCT, { slug: 'air-max' })).toMatchObject(
      refusal({ code: 'NOT_FOUND' }),
    )
  })

  test.each([
    [
      'an equal old price',
      { oldPrice: AIR_MAX.price },
      { oldPrice: 'INVALID' },
    ],
    ['a smaller old price', { oldPrice: 100 }, { oldPrice: 'INVALID' }],
    ['a price of zero', { price: 0 }, { price: 'INVALID' }],
    ['a price too large', { price: 100_000_001 }, { price: 'INVALID' }],
    [
      'an old price too large',
      { oldPrice: 100_000_001 },
      { oldPrice: 'INVALID' },
    ],
    ['an empty name', { name: ' ' }, { name: 'REQUIRED' }],
    ['a wrong slug', { slug: 'Air Max' }, { slug: 'INVALID' }],
    [
      'a long description',
      { description: 'a'.repeat(2001) },
      { description: 'TOO_LONG' },
    ],
    ['an empty material', { material: ' ' }, { material: 'REQUIRED' }],
    ['an empty country', { country: ' ' }, { country: 'REQUIRED' }],
    ['a long country', { country: 'a'.repeat(101) }, { country: 'TOO_LONG' }],
    ['a year too early', { releaseYear: 1899 }, { releaseYear: 'INVALID' }],
    ['a year too late', { releaseYear: 2101 }, { releaseYear: 'INVALID' }],
    [
      'a category id of no category',
      { categoryId: UNKNOWN_ID },
      {
        categoryId: 'INVALID',
      },
    ],
    ['no colors', { colors: [] }, { colors: 'TOO_SHORT' }],
    [
      'too many colors',
      {
        colors: Array.from({ length: 21 }, (_, number) => ({
          name: `color ${number}`,
          hex: '#000000',
          sizes: [42],
        })),
      },
      { colors: 'TOO_LONG' },
    ],
    [
      'two colors of one name',
      {
        colors: [
          { name: 'Black', hex: '#000000', sizes: [42] },
          { name: 'BLACK', hex: '#111111', sizes: [42] },
        ],
      },
      { colors: 'TAKEN' },
    ],
    [
      'a color id that the product does not have',
      {
        colors: [{ id: UNKNOWN_ID, name: 'A', hex: '#000000', sizes: [42] }],
      },
      { colors: 'INVALID' },
    ],
  ])('refuses %s', async (_, changes, fields) => {
    expect(await create(changes)).toMatchObject(refusedFields(fields))
    expect(await countProducts()).toBe(0)
  })

  test.each([
    ['a price with a fraction of a cent', { price: 1.5 }],
    ['a release year with a fraction', { releaseYear: 2025.5 }],
  ])('refuses %s', async (_, changes) => {
    expect(await create(changes)).toMatchObject({
      errors: [{ extensions: { code: 'BAD_REQUEST' } }],
    })
    expect(await countProducts()).toBe(0)
  })

  test.each([
    ['a wrong hex', { hex: '#fff' }, { 'colors.0.hex': 'INVALID' }],
    ['no sizes', { sizes: [] }, { 'colors.0.sizes': 'TOO_SHORT' }],
    [
      'too many sizes',
      { sizes: Array.from({ length: 31 }, (_, number) => 15 + number) },
      { 'colors.0.sizes': 'TOO_LONG' },
    ],
    ['a long name', { name: 'a'.repeat(101) }, { 'colors.0.name': 'TOO_LONG' }],
    ['one size twice', { sizes: [42, 42.0] }, { 'colors.0.sizes': 'INVALID' }],
    ['a size too small', { sizes: [14] }, { 'colors.0.sizes': 'INVALID' }],
    ['a size too large', { sizes: [61] }, { 'colors.0.sizes': 'INVALID' }],
    ['a size too fine', { sizes: [42.55] }, { 'colors.0.sizes': 'INVALID' }],
  ])('refuses a color with %s', async (_, changes, fields) => {
    const color = { name: 'Black', hex: '#000000', sizes: [42], ...changes }

    expect(await create({ colors: [color] })).toMatchObject(
      refusedFields(fields),
    )
  })

  test('refuses a taken slug', async () => {
    await create()

    expect(await create({ name: 'Another' })).toMatchObject(
      refusedFields({ slug: 'TAKEN' }),
    )
    expect(await countProducts()).toBe(1)
  })

  test('creates one product when two with one slug come at once', async () => {
    const answers = await Promise.all([create(), create()])

    expect(JSON.stringify(answers)).toContain('"fields":{"slug":"TAKEN"}')
    expect(await countProducts()).toBe(1)
  })

  test.each([
    ['a guest', '', 'UNAUTHORIZED'],
    ['a user', 'USER', 'FORBIDDEN'],
    ['a manager', 'MANAGER', 'FORBIDDEN'],
  ])('does not let %s create a product', async (_, role, code) => {
    if (role) await setRole(app, role)

    const body = await create({}, role ? cookie : '')

    expect(body).toMatchObject(refusal({ code }))
    expect(await countProducts()).toBe(0)
  })

  test.each([
    [
      'a negative stock',
      'update product_sizes set stock = -1',
      'product_sizes_stock_check',
    ],
    [
      'one size of a color twice',
      `insert into product_sizes (color_id, size, stock)
       select color_id, size, 0 from product_sizes limit 1`,
      'product_sizes_size_unique',
    ],
    [
      'an old price that is not greater than the price',
      'update products set old_price = price',
      'products_old_price_check',
    ],
    [
      'a price of zero',
      'update products set price = 0, old_price = null',
      'products_price_check',
    ],
  ])('the database refuses %s', async (_, query, constraint) => {
    await create()

    await expect(database.db.$client.query(query)).rejects.toMatchObject({
      constraint,
    })
  })
})
