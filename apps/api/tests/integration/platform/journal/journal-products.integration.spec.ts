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
import { askAs } from '@tests/support/utils/account.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import {
  forgetJournal,
  readEntries,
  registerStaff,
} from '@tests/support/utils/journal.utils'
import { uploadPhoto } from '@tests/support/utils/photos.utils'
import {
  CHANGE_STOCK,
  UPDATE_PRODUCT,
} from '@tests/support/utils/products.constants'
import {
  createProduct,
  insertCategory,
  registerAdmin,
  removeProducts,
} from '@tests/support/utils/products.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

function value(field: string, before: string | null, after: string | null) {
  return { field, detail: null, before, after }
}

function stock(detail: string, before: string, after: string): object {
  return { field: 'STOCK', detail, before, after }
}

describe('journal of products', () => {
  let app: INestApplication
  let database: DatabaseService
  let admin: string
  let categoryId: string
  let id: string

  beforeAll(async () => {
    app = await createAppOnEmptyDatabase()
    database = app.get(DatabaseService)

    admin = await registerAdmin(app)

    jest.restoreAllMocks()
  })

  beforeEach(async () => {
    acceptCaptcha()
    acceptEveryCall()

    await removeProducts(app)
    await database.db.$client.query(
      "delete from users where email <> 'admin@example.com'",
    )

    categoryId = await insertCategory(app, 'Sneakers', 'sneakers')
    id = await createProduct(app, admin, categoryId)

    await forgetJournal(app)
  })

  afterEach(() => void jest.restoreAllMocks())

  afterAll(async () => {
    await database.db.$client.query('delete from pgboss.job')

    await app.close()
  })

  function update(input: object): Promise<unknown> {
    return askAs(app, admin, UPDATE_PRODUCT, { id, input })
  }

  async function findChanges(): Promise<object[] | undefined> {
    const [entry] = await readEntries(app, admin)

    return entry?.changes
  }

  test('records a new product with its prices', async () => {
    const created = await createProduct(app, admin, categoryId, {
      name: 'Forum',
      slug: 'forum',
    })

    expect(await readEntries(app, admin)).toMatchObject([
      {
        action: 'PRODUCT_CREATED',
        subjectId: created,
        subjectName: 'Forum',
        author: { role: 'ADMIN' },
        changes: [
          value('PRICE', null, '899000'),
          value('OLD_PRICE', null, '1199000'),
        ],
      },
    ])
  })

  test('records the old and the new value of each changed field', async () => {
    const other = await insertCategory(app, 'Running', 'running')

    await update({
      price: 799_000,
      oldPrice: null,
      isWithdrawn: true,
      material: 'Leather',
      categoryId: other,
    })

    expect(await readEntries(app, admin)).toMatchObject([
      { action: 'PRODUCT_CHANGED', subjectId: id, subjectName: 'Air Max' },
    ])
    expect(await findChanges()).toEqual([
      value('PRICE', '899000', '799000'),
      value('OLD_PRICE', '1199000', null),
      value('IS_WITHDRAWN', 'false', 'true'),
      value('CATEGORY', 'Sneakers', 'Running'),
    ])
  })

  test.each([
    ['DESCRIPTION', { description: 'Heavy boots' }],
    ['COLORS', { colors: [{ name: 'Red', hex: '#ff0000', sizes: [42] }] }],
  ])('records a change of %s as a fact', async (field, input) => {
    await update(input)

    expect(await findChanges()).toEqual([value(field, null, null)])
  })

  test('records a change of the photos as a fact', async () => {
    const fileId = await uploadPhoto(app)

    await update({ photos: [{ fileId, alt: 'From the side' }] })

    expect(await findChanges()).toEqual([value('PHOTOS', null, null)])
  })

  test('writes nothing for a product saved as it was', async () => {
    const { rows } = await database.db.$client.query<{
      id: string
      name: string
      hex: string
      sizes: number[]
    }>(
      `select c.id, c.name, c.hex, array_agg(s.size::float order by s.size) as sizes
       from product_colors c join product_sizes s on s.color_id = c.id
       group by c.id`,
    )

    await update({
      name: 'Air Max',
      price: 899_000,
      country: 'Vietnam',
      colors: rows,
      photos: [],
    })
    await update({})

    expect(await readEntries(app, admin)).toEqual([])
  })

  async function findSizeIds(): Promise<string[]> {
    const { rows } = await database.db.$client.query<{ id: string }>(
      `select s.id from product_sizes s join product_colors c on c.id = color_id
       order by c.product_id = $1 desc, c.name, s.size`,
      [id],
    )

    return rows.map((row) => row.id)
  }

  function changeStock(changes: object[]): Promise<unknown> {
    return askAs(app, admin, CHANGE_STOCK, { input: { changes } })
  }

  test('records the stock of each product with the sizes it names', async () => {
    const forum = await createProduct(app, admin, categoryId, {
      name: 'Forum',
      slug: 'forum',
      colors: [{ name: 'Green', hex: '#00ff00', sizes: [40] }],
    })
    await forgetJournal(app)
    const [black, white, , green] = await findSizeIds()

    await changeStock([
      { sizeId: white, change: 5 },
      { sizeId: black, change: 2 },
      { sizeId: green, change: 1 },
    ])

    const entries = await readEntries(app, admin)

    expect(entries).toHaveLength(2)
    expect(entries).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          action: 'PRODUCT_STOCK_CHANGED',
          subjectId: id,
          subjectName: 'Air Max',
          changes: [
            stock('White, 42.5', '0', '5'),
            stock('Black, 42', '0', '2'),
          ],
        }),
        expect.objectContaining({
          subjectId: forum,
          changes: [stock('Green, 40', '0', '1')],
        }),
      ]),
    )
  })

  test.each([
    ['a change of 0', 0],
    ['a refused change', -1],
  ])('writes nothing for %s', async (_name, change) => {
    const [sizeId] = await findSizeIds()

    await changeStock([{ sizeId, change }])

    expect(await readEntries(app, admin)).toEqual([])
  })

  test('writes nothing for a refused change', async () => {
    await createProduct(app, admin, categoryId, {
      slug: 'forum',
      name: 'Forum',
    })
    await forgetJournal(app)

    await update({ slug: 'forum', price: 1 })

    expect(await readEntries(app, admin)).toEqual([])
  })

  test('shows a manager nothing of products', async () => {
    await update({ price: 799_000 })
    const manager = await registerStaff(app, 'm@example.com', 'MANAGER')

    expect(await readEntries(app, manager)).toEqual([])
    expect(await readEntries(app, manager, { section: 'PRODUCTS' })).toEqual([])
    expect(await readEntries(app, manager, { subjectId: id })).toEqual([])
  })
})
