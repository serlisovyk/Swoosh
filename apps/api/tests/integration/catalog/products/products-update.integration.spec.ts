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
import {
  resetDatabase,
  waitForLockWaits,
} from '@tests/support/utils/database.utils'
import {
  PRODUCT,
  UNKNOWN_ID,
  UPDATE_PRODUCT,
} from '@tests/support/utils/products.constants'
import {
  createProduct,
  findId,
  insertCategory,
  registerAdmin,
  removeProducts,
  setRole,
} from '@tests/support/utils/products.utils'

interface StoredSize {
  id: string
  color: string
  size: string
  stock: number
}

function refusal(extensions: object): object {
  return { data: null, errors: [{ extensions }] }
}

describe('change of a product', () => {
  let app: INestApplication
  let database: DatabaseService
  let cookie: string
  let categoryId: string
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

    categoryId = await insertCategory(app, 'Sneakers', 'sneakers')
    id = await createProduct(app, cookie, categoryId)
  })

  afterAll(async () => {
    await app.close()
  })

  function update(input: object, as = cookie): Promise<unknown> {
    return askAs(app, as, UPDATE_PRODUCT, { id, input })
  }

  async function findSizes(): Promise<StoredSize[]> {
    const { rows } = await database.db.$client.query<StoredSize>(
      `select product_sizes.id, product_colors.name as color, size, stock
       from product_sizes
       join product_colors on product_colors.id = color_id
       order by product_colors.name, size`,
    )

    return rows
  }

  function findColorId(name: string): Promise<string> {
    return findId(app, 'select id from product_colors where name = $1', name)
  }

  async function storeStock(stock: number): Promise<void> {
    await database.db.$client.query('update product_sizes set stock = $1', [
      stock,
    ])
  }

  test('changes only what was sent', async () => {
    const sizes = await findSizes()

    const body = await update({ name: 'Air Force', isHit: false })

    expect(body).toMatchObject({
      data: {
        updateProduct: {
          name: 'Air Force',
          isHit: false,
          slug: 'air-max',
          price: 899_000,
          oldPrice: 1_199_000,
          material: 'Leather',
        },
      },
    })
    expect(await findSizes()).toEqual(sizes)
  })

  test('changes the characteristics', async () => {
    const changes = { gender: 'WOMEN', country: 'Italy', releaseYear: 2024 }

    const body = await update(changes)

    expect(body).toMatchObject({ data: { updateProduct: changes } })
  })

  test('changes nothing for an empty input', async () => {
    expect(await update({})).toHaveProperty(
      'data.updateProduct.name',
      'Air Max',
    )
  })

  test('empties the values that may be left out', async () => {
    const body = await update({
      oldPrice: null,
      material: null,
      country: null,
      releaseYear: null,
    })

    expect(body).toMatchObject({
      data: {
        updateProduct: {
          oldPrice: null,
          material: null,
          country: null,
          releaseYear: null,
          discountPercent: 0,
        },
      },
    })
  })

  test.each([
    ['a price not below the old one', { price: 1_199_000 }],
    ['an old price not above the price', { oldPrice: 899_000 }],
    ['both', { price: 500, oldPrice: 400 }],
  ])('refuses %s', async (_, input) => {
    expect(await update(input)).toMatchObject(
      refusal({
        code: 'VALIDATION_FAILED',
        fields: { oldPrice: 'INVALID' },
      }),
    )
    expect(await update({})).toMatchObject({
      data: { updateProduct: { price: 899_000, oldPrice: 1_199_000 } },
    })
  })

  test.each([
    ['name', 'REQUIRED'],
    ['gender', 'REQUIRED'],
    ['price', 'INVALID'],
    ['categoryId', 'INVALID'],
    ['isHit', 'INVALID'],
    ['isWithdrawn', 'INVALID'],
    ['colors', 'REQUIRED'],
  ])('refuses null as the new %s', async (field, error) => {
    expect(await update({ [field]: null })).toMatchObject(
      refusal({ code: 'VALIDATION_FAILED', fields: { [field]: error } }),
    )
  })

  test.each([
    ['a taken slug', { slug: 'air-force' }, { slug: 'TAKEN' }],
    [
      'an unknown category',
      { categoryId: UNKNOWN_ID },
      { categoryId: 'INVALID' },
    ],
  ])('refuses %s', async (_, input, fields) => {
    await createProduct(app, cookie, categoryId, { slug: 'air-force' })

    expect(await update(input)).toMatchObject(
      refusal({ code: 'VALIDATION_FAILED', fields }),
    )
  })

  test('keeps the ids and the stock of the sizes that stay', async () => {
    await database.db.$client.query(
      'update product_sizes set stock = 5 where size = 42.5',
    )

    const [black, white42, white43] = await findSizes()

    const body = await update({
      colors: [
        {
          id: await findColorId('White'),
          name: 'Snow',
          hex: '#fafafa',
          sizes: [42.5, 44],
        },
        { name: 'Red', hex: '#ff0000', sizes: [40] },
      ],
    })

    expect(body).toMatchObject({
      data: {
        updateProduct: {
          colors: [
            { name: 'Red', hex: '#ff0000' },
            { name: 'Snow', hex: '#fafafa' },
          ],
        },
      },
    })
    expect(await findSizes()).toEqual([
      { id: expect.any(String), color: 'Red', size: '40.0', stock: 0 },
      { ...white42, color: 'Snow' },
      { id: expect.any(String), color: 'Snow', size: '44.0', stock: 0 },
    ])
    expect(white43?.size).toBe('43.0')
    expect(black?.color).toBe('Black')
  })

  test.each([
    [
      'a size left out',
      [
        ['White', [43]],
        ['Black', [42]],
      ],
    ],
    ['a color left out', [['White', [42.5, 43]]]],
  ] as const)('refuses %s that has stock', async (_, kept) => {
    await storeStock(1)

    const sizes = await findSizes()

    const colors = await Promise.all(
      kept.map(async ([name, keptSizes]) => ({
        id: await findColorId(name),
        name,
        hex: '#000000',
        sizes: keptSizes,
      })),
    )

    expect(await update({ name: 'Air Force', colors })).toMatchObject(
      refusal({ code: 'VALIDATION_FAILED', fields: { colors: 'INVALID' } }),
    )
    expect(await findSizes()).toEqual(sizes)
    expect(await update({})).toHaveProperty(
      'data.updateProduct.name',
      'Air Max',
    )
  })

  test('refuses a color with stock that is sent without its id', async () => {
    await storeStock(1)

    const sizes = await findSizes()

    const colors = [
      { name: 'White', hex: '#ffffff', sizes: [42.5, 43] },
      { name: 'Black', hex: '#000000', sizes: [42] },
    ]

    expect(await update({ colors })).toMatchObject(
      refusal({ code: 'VALIDATION_FAILED', fields: { colors: 'INVALID' } }),
    )
    expect(await findSizes()).toEqual(sizes)
  })

  test('refuses to remove a size that gets stock at the same moment', async () => {
    const color = { name: 'Red', hex: '#ff0000', sizes: [40] }
    const holder = await database.db.$client.connect()

    await holder.query('begin; update product_sizes set stock = 1')

    const answer = update({ colors: [color] })

    try {
      await waitForLockWaits(database.db, 1)
    } finally {
      await holder.query('commit')

      holder.release()
    }

    expect(await answer).toMatchObject(
      refusal({ code: 'VALIDATION_FAILED', fields: { colors: 'INVALID' } }),
    )
    expect(await findSizes()).toHaveLength(3)
  })

  test.each([
    ['one color twice', ['White', 'White'], ['A', 'B'], 'INVALID'],
    [
      'two colors with swapped names',
      ['White', 'Black'],
      ['Black', 'White'],
      'TAKEN',
    ],
  ])('refuses %s', async (_, colors, names, error) => {
    const sizes = await findSizes()

    const input = {
      colors: await Promise.all(
        colors.map(async (color, index) => ({
          id: await findColorId(color),
          name: names[index],
          hex: '#000000',
          sizes: [41],
        })),
      ),
    }

    expect(await update(input)).toMatchObject(
      refusal({ code: 'VALIDATION_FAILED', fields: { colors: error } }),
    )
    expect(await findSizes()).toEqual(sizes)
  })

  test('refuses the color of another product', async () => {
    const foreignId = await findColorId('Black')

    id = await createProduct(app, cookie, categoryId, { slug: 'air-force' })

    const color = { id: foreignId, name: 'Mine', hex: '#000000', sizes: [41] }

    expect(await update({ colors: [color] })).toMatchObject(
      refusal({ fields: { colors: 'INVALID' } }),
    )
    expect(await findSizes()).toHaveLength(6)
  })

  test('hides a withdrawn product from a customer and puts it back', async () => {
    await storeStock(2)

    const sizes = await findSizes()

    expect(await update({ isWithdrawn: true })).toHaveProperty(
      'data.updateProduct.isWithdrawn',
      true,
    )
    expect(await sendQuery(app, PRODUCT, { slug: 'air-max' })).toMatchObject(
      refusal({ code: 'NOT_FOUND' }),
    )
    expect(await findSizes()).toEqual(sizes)

    await update({ isWithdrawn: false })

    expect(await sendQuery(app, PRODUCT, { slug: 'air-max' })).toHaveProperty(
      'data.product.slug',
      'air-max',
    )
  })

  test('refuses one of two edits at once that would break the prices', async () => {
    const holder = await database.db.$client.connect()

    await holder.query('begin; select from products for update')

    const answers = Promise.all([
      update({ price: 1_000_000 }),
      update({ oldPrice: 950_000 }),
    ])

    try {
      await waitForLockWaits(database.db, 2)
    } finally {
      await holder.query('commit')

      holder.release()
    }

    expect(JSON.stringify(await answers)).toContain(
      '"fields":{"oldPrice":"INVALID"}',
    )

    const { rows } = await database.db.$client.query(
      'select from products where old_price > price',
    )

    expect(rows).toHaveLength(1)
  })

  test('takes two edits of the colors at once one after another', async () => {
    const color = { name: 'Red', hex: '#ff0000', sizes: [40] }
    const holder = await database.db.$client.connect()

    await holder.query('begin; select from products for update')

    const answers = Promise.all([
      update({ colors: [color] }),
      update({ colors: [color] }),
    ])

    try {
      await waitForLockWaits(database.db, 2)
    } finally {
      await holder.query('commit')

      holder.release()
    }

    expect(JSON.stringify(await answers)).not.toContain('errors')
    expect(await findSizes()).toMatchObject([{ color: 'Red' }])
  })

  test('says that there is no product to be changed', async () => {
    id = UNKNOWN_ID

    expect(await update({ name: 'A' })).toMatchObject(
      refusal({ code: 'NOT_FOUND' }),
    )

    id = 'air-max'

    expect(await update({ name: 'A' })).toMatchObject(
      refusal({ code: 'BAD_REQUEST' }),
    )
  })

  test.each([
    ['a guest', '', 'UNAUTHORIZED'],
    ['a user', 'USER', 'FORBIDDEN'],
    ['a manager', 'MANAGER', 'FORBIDDEN'],
  ])('does not let %s change a product', async (_, role, code) => {
    if (role) await setRole(app, role)

    const body = await update({ isWithdrawn: true }, role ? cookie : '')

    expect(body).toMatchObject(refusal({ code }))
    expect(await sendQuery(app, PRODUCT, { slug: 'air-max' })).toHaveProperty(
      'data.product.isWithdrawn',
      false,
    )
  })
})
