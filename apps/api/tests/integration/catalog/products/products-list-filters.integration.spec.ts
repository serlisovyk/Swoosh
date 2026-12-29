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
import { refusal } from '@tests/support/utils/answers.utils'
import { createTestApp } from '@tests/support/utils/app.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'
import { UNKNOWN_ID } from '@tests/support/utils/products.constants'
import {
  createProduct,
  insertCategory,
  registerAdmin,
} from '@tests/support/utils/products.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const ADMIN_PRODUCTS = `query ($input: AdminProductsInput!) {
  adminProducts(input: $input) {
    total
    items { name }
  }
}`

const SHOES = [
  { name: 'Air Jordan 1', gender: 'MEN', isBoot: false, black: 0, white: 0 },
  { name: 'Adidas Samba', gender: 'WOMEN', isBoot: false, black: 1, white: 0 },
  { name: 'Puma Suede', gender: 'UNISEX', isBoot: true, black: 4, white: 6 },
  { name: 'Retro Court', gender: 'KIDS', isBoot: true, black: 5, white: 6 },
  { name: 'Retro Trail', gender: 'MEN', isBoot: true, black: 3, white: 0 },
  { name: 'Reebok Club', gender: 'MEN', isBoot: false, black: 0, white: 0 },
]

const ALL_NAMES = SHOES.map(({ name }) => name).toReversed()

function found(...names: string[]): object {
  return {
    data: {
      adminProducts: {
        total: names.length,
        items: names.map((name) => ({ name })),
      },
    },
  }
}

describe('filters of the list of products', () => {
  let app: INestApplication
  let database: DatabaseService
  let cookie: string
  let bootsId: string

  beforeAll(async () => {
    app = await createTestApp()
    database = app.get(DatabaseService)

    await resetDatabase(database)

    cookie = await registerAdmin(app)

    jest.restoreAllMocks()

    acceptEveryCall()

    const sneakersId = await insertCategory(app, 'Sneakers', 'sneakers')

    bootsId = await insertCategory(app, 'Boots', 'boots')

    for (const [number, shoe] of SHOES.entries()) {
      const { name, gender, isBoot, black, white } = shoe
      const categoryId = isBoot ? bootsId : sneakersId
      const changes = { name, gender, slug: `shoe-${number}` }

      const id = await createProduct(app, cookie, categoryId, changes)

      await setStock(id, 'Black', 42, black)
      await setStock(id, 'White', 43, white)
    }

    await database.db.$client.query(
      "update products set is_withdrawn = true where name = 'Retro Trail'",
    )

    await database.db.$client.query(
      `delete from product_colors where product_id in
         (select id from products where name = 'Reebok Club')`,
    )
  })

  afterAll(() => app.close())

  async function setStock(
    productId: string,
    color: string,
    size: number,
    stock: number,
  ): Promise<void> {
    await database.db.$client.query(
      `update product_sizes set stock = $4 where size = $3 and color_id in
         (select id from product_colors where product_id = $1 and name = $2)`,
      [productId, color, size, stock],
    )
  }

  function list(input: object): Promise<unknown> {
    return askAs(app, cookie, ADMIN_PRODUCTS, { input })
  }

  test.each([
    ['a name with a typo', { search: 'Jorden' }, ['Air Jordan 1']],
    ['spaces alone', { search: '  ' }, ALL_NAMES],
    [
      'men, without unisex',
      { gender: 'MEN' },
      ['Reebok Club', 'Retro Trail', 'Air Jordan 1'],
    ],
    ['unisex', { gender: 'UNISEX' }, ['Puma Suede']],
    [
      'in stock',
      { stock: 'IN_STOCK' },
      ['Retro Trail', 'Retro Court', 'Puma Suede', 'Adidas Samba'],
    ],
    [
      'low, from 1 to 10 pairs of all colors',
      { stock: 'LOW' },
      ['Retro Trail', 'Puma Suede', 'Adidas Samba'],
    ],
    ['sold out', { stock: 'SOLD_OUT' }, ['Reebok Club', 'Air Jordan 1']],
    ['withdrawn', { isWithdrawn: true }, ['Retro Trail']],
    [
      'on sale',
      { isWithdrawn: false },
      [
        'Reebok Club',
        'Retro Court',
        'Puma Suede',
        'Adidas Samba',
        'Air Jordan 1',
      ],
    ],
  ])('finds %s', async (_, input, names) => {
    expect(await list(input)).toEqual(found(...names))
  })

  test('finds the products of a category', async () => {
    expect(await list({ categoryId: bootsId })).toEqual(
      found('Retro Trail', 'Retro Court', 'Puma Suede'),
    )
  })

  test('holds every filter at once', async () => {
    const input = {
      search: 'Retro',
      categoryId: bootsId,
      gender: 'MEN',
      stock: 'LOW',
      isWithdrawn: true,
    }

    expect(await list(input)).toEqual(found('Retro Trail'))

    const others = [
      { search: 'Puma' },
      { categoryId: UNKNOWN_ID },
      { gender: 'WOMEN' },
      { stock: 'SOLD_OUT' },
      { isWithdrawn: false },
    ]

    for (const other of others) {
      expect(await list({ ...input, ...other })).toEqual(found())
    }
  })

  test('takes null for no filter', async () => {
    const input = {
      search: null,
      categoryId: null,
      gender: null,
      stock: null,
      isWithdrawn: null,
      isDraft: null,
    }

    expect(await list(input)).toEqual(found(...ALL_NAMES))
  })

  test('counts in total what the filters find', async () => {
    expect(await list({ stock: 'LOW', pageSize: 1 })).toEqual({
      data: {
        adminProducts: { total: 3, items: [{ name: 'Retro Trail' }] },
      },
    })
  })

  test('finds nothing in an unknown category', async () => {
    expect(await list({ categoryId: UNKNOWN_ID })).toEqual(found())
  })

  test.each([
    [{ search: 'a'.repeat(101) }, { search: 'TOO_LONG' }],
    [{ categoryId: 'boots' }, { categoryId: 'INVALID' }],
  ])('refuses %j', async (input, fields) => {
    expect(await list(input)).toMatchObject(
      refusal('VALIDATION_FAILED', fields),
    )
  })

  test.each([{ gender: 'BOYS' }, { stock: 'MANY' }])(
    'refuses %j',
    async (input) => {
      expect(await list(input)).toMatchObject({
        errors: [{ extensions: { code: 'BAD_REQUEST' } }],
      })
    },
  )
})
