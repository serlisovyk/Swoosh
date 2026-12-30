import type { INestApplication } from '@nestjs/common'
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { DatabaseService } from '@/common/database'
import { ProductsRepository } from '@/modules/catalog/products/products.repository'
import { askAs } from '@tests/support/utils/account.utils'
import { refusal } from '@tests/support/utils/answers.utils'
import { readCsvLines } from '@tests/support/utils/csv.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import {
  ADMIN_PRODUCTS_CSV,
  INSERT_PLAIN_PRODUCTS,
  INSERT_PLAIN_SIZES,
  PRODUCTS_CSV_HEADINGS,
} from '@tests/support/utils/products.constants'
import {
  createProduct,
  insertCategory,
  registerAdmin,
  removeProducts,
} from '@tests/support/utils/products.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const AIR_MAX_START = 'Air Max,air-max,Sneakers,Men,On sale'

const AIR_MAX_END = '8990.00,11990.00,Leather,Vietnam,2025'

describe('the products as CSV', () => {
  let app: INestApplication
  let database: DatabaseService
  let admin: string
  let categoryId: string

  beforeAll(async () => {
    app = await createAppOnEmptyDatabase()
    database = app.get(DatabaseService)

    admin = await registerAdmin(app)
  })

  beforeEach(async () => {
    acceptEveryCall()

    await removeProducts(app)

    categoryId = await insertCategory(app, 'Sneakers', 'sneakers')
  })

  afterEach(() => void jest.restoreAllMocks())

  afterAll(() => app.close())

  async function query(text: string, values: unknown[] = []): Promise<void> {
    await database.db.$client.query(text, values)
  }

  function create(changes: object = {}): Promise<string> {
    return createProduct(app, admin, categoryId, changes)
  }

  function ask(input: object = {}, separator = 'COMMA'): Promise<unknown> {
    return askAs(app, '', ADMIN_PRODUCTS_CSV, { input, separator })
  }

  async function readLines(
    input: object = {},
    separator = 'COMMA',
  ): Promise<string[]> {
    return readCsvLines(await ask(input, separator))
  }

  test('writes one row per size, colors by name and sizes from the smallest', async () => {
    await create()
    await query('update product_sizes set stock = 7 where size = 43')

    expect(await readLines()).toEqual([
      PRODUCTS_CSV_HEADINGS,
      `${AIR_MAX_START},Black,42,0,${AIR_MAX_END}`,
      `${AIR_MAX_START},White,42.5,0,${AIR_MAX_END}`,
      `${AIR_MAX_START},White,43,7,${AIR_MAX_END}`,
    ])
  })

  test('writes fractions with a comma after a semicolon', async () => {
    await create()

    const lines = await readLines({}, 'SEMICOLON')

    expect(lines[2]).toContain(';White;42,5;0;8990,00;11990,00;')
  })

  test('says that a product is a draft or withdrawn', async () => {
    await create()
    await create({ name: 'Forum', slug: 'forum' })
    await query(
      `update products set is_withdrawn = true, published_at = null
       where slug = 'air-max'`,
    )
    await query(`update products set is_withdrawn = true where slug = 'forum'`)

    const lines = await readLines({ sort: 'NAME_ASC' })

    expect(lines[1]).toContain('Air Max,air-max,Sneakers,Men,Draft,')
    expect(lines[4]).toContain('Forum,forum,Sneakers,Men,Withdrawn,')
  })

  test('leaves empty what a product does not have, and keeps a formula a text', async () => {
    await create({
      name: '=1+1',
      oldPrice: null,
      material: null,
      country: null,
      releaseYear: null,
    })
    await query('delete from product_colors')

    const [, row] = await readLines()

    expect(row).toBe(`'=1+1,air-max,Sneakers,Men,On sale,,,,8990.00,,,,`)
  })

  test('has the products of the filtered list in its order', async () => {
    await create()
    await create({ name: 'Forum', slug: 'forum' })
    await create({ name: 'Gazelle', slug: 'gazelle', gender: 'WOMEN' })

    const lines = await readLines({ gender: 'MEN', sort: 'NAME_DESC' })

    const names = lines.slice(1).map((line) => line.split(',')[0])

    expect([...new Set(names)]).toEqual(['Forum', 'Air Max'])
  })

  test('has the products of every page of the list', async () => {
    await query(INSERT_PLAIN_PRODUCTS, [1001, categoryId])
    await query(INSERT_PLAIN_SIZES)

    const [, ...rows] = await readLines()

    expect(rows).toHaveLength(1001)
    expect(rows.every((row) => row.includes(',White,42,0,90.00,'))).toBe(true)
  })

  test('takes no page', async () => {
    expect(await ask({ page: 1 })).toMatchObject({
      errors: [{ extensions: { code: 'BAD_REQUEST' } }],
    })
  })

  test('gives only the headings when nothing is found', async () => {
    await create()

    expect(await readLines({ gender: 'KIDS' })).toEqual([PRODUCTS_CSV_HEADINGS])
  })

  test('gives no file of more than 10000 products', async () => {
    await query(INSERT_PLAIN_PRODUCTS, [10_001, categoryId])

    expect(await ask()).toMatchObject(
      refusal('VALIDATION_FAILED', { input: 'TOO_LONG' }),
    )
  })

  test('gives a file of 10000 products, counted under the filters', async () => {
    await query(INSERT_PLAIN_PRODUCTS, [10_001, categoryId])
    await query(`update products set gender = 'KIDS' where slug = 'plain-1'`)

    const lines = await readLines({ gender: 'UNISEX' })

    expect(lines).toHaveLength(10_001)
  })

  test('leaves out sizes added while the file is made', async () => {
    await query(INSERT_PLAIN_PRODUCTS, [1, categoryId])

    const repository = app.get(ProductsRepository)
    const count = repository.count.bind(repository)

    jest.spyOn(repository, 'count').mockImplementation(async (...args) => {
      const total = await count(...args)

      await query(INSERT_PLAIN_SIZES)

      return total
    })

    const [, row] = await readLines()

    expect(row).toContain(',Draft,,,,90.00,')
  })

  test('allows 5 files a minute', async () => {
    jest.restoreAllMocks()

    for (let call = 0; call < 4; call += 1) await ask()

    expect(await readLines()).toEqual([PRODUCTS_CSV_HEADINGS])

    expect(await ask()).toMatchObject({
      errors: [{ extensions: { code: 'TOO_MANY_REQUESTS' } }],
    })
  })
})
