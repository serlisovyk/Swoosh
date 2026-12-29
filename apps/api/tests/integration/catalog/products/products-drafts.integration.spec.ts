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
import { refusal } from '@tests/support/utils/answers.utils'
import { createTestApp, sendQuery } from '@tests/support/utils/app.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'
import {
  ADMIN_PRODUCT,
  AIR_MAX,
  CREATE_PRODUCT,
  PRODUCT,
  UPDATE_PRODUCT,
} from '@tests/support/utils/products.constants'
import {
  createProduct,
  findId,
  insertCategory,
  registerAdmin,
  removeProducts,
} from '@tests/support/utils/products.utils'

const PUBLISH = `mutation ($id: ID!) {
  updateProduct(id: $id, input: { isWithdrawn: false }) { publishedAt }
}`

const ADMIN_SLUGS = `query ($input: AdminProductsInput!) {
  adminProducts(input: $input) { total items { slug } }
}`

describe('drafts of products', () => {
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

    categoryId = await insertCategory(app, 'Sneakers', 'sneakers')
  })

  afterAll(() => app.close())

  function create(): Promise<unknown> {
    const input = { ...AIR_MAX, categoryId }

    return askAs(app, cookie, CREATE_PRODUCT, { input })
  }

  async function createDraft(): Promise<string> {
    await create()

    return findId(app, 'select id from products where slug = $1', AIR_MAX.slug)
  }

  function update(id: string, input: object): Promise<unknown> {
    return askAs(app, cookie, UPDATE_PRODUCT, { id, input })
  }

  function read(id: string): Promise<unknown> {
    return sendQuery(app, ADMIN_PRODUCT, { id })
  }

  async function findDates(): Promise<Date[]> {
    const { rows } = await database.db.$client.query<{ published_at: Date }>(
      'select published_at from products',
    )

    return rows.map(({ published_at }) => published_at)
  }

  test('makes a new product a draft', async () => {
    expect(await create()).toMatchObject({
      data: { createProduct: { isWithdrawn: true } },
    })
    expect(await findDates()).toEqual([null])
  })

  test('gives a draft no page on the storefront', async () => {
    await createDraft()

    expect(await sendQuery(app, PRODUCT, { slug: 'air-max' })).toMatchObject(
      refusal('NOT_FOUND'),
    )
  })

  test('publishes a draft and dates its first sale', async () => {
    const id = await createDraft()

    expect(await update(id, { isWithdrawn: false })).toMatchObject({
      data: { updateProduct: { isWithdrawn: false } },
    })
    expect(await read(id)).toMatchObject({
      data: { adminProduct: { publishedAt: expect.any(String) } },
    })
    expect(await sendQuery(app, PRODUCT, { slug: 'air-max' })).toMatchObject({
      data: { product: { id } },
    })
  })

  test('keeps the date through a withdrawal and a return', async () => {
    const id = await createDraft()

    await update(id, { isWithdrawn: false })

    const [published] = await findDates()

    await update(id, { isWithdrawn: true })

    expect(await sendQuery(app, PRODUCT, { slug: 'air-max' })).toMatchObject({
      data: { product: { isWithdrawn: true } },
    })

    await update(id, { isWithdrawn: false })

    expect(await findDates()).toEqual([published])
  })

  test.each([
    ['another field', { name: 'Air Max 2' }],
    ['a withdrawal', { isWithdrawn: true }],
  ])('leaves a draft a draft after %s', async (_, input) => {
    const id = await createDraft()

    await update(id, input)

    expect(await read(id)).toMatchObject({
      data: { adminProduct: { isWithdrawn: true, publishedAt: null } },
    })
  })

  test('changes nothing when isWithdrawn is null', async () => {
    const id = await createDraft()

    expect(await update(id, { isWithdrawn: null })).toMatchObject(
      refusal('VALIDATION_FAILED', { isWithdrawn: expect.any(String) }),
    )
    expect(await findDates()).toEqual([null])
  })

  test('leaves one date after two publications at once', async () => {
    const id = await createDraft()

    function publish(): Promise<unknown> {
      return askAs(app, cookie, PUBLISH, { id })
    }

    const [first, second] = await Promise.all([publish(), publish()])

    expect(first).toEqual(second)
    expect(first).toMatchObject({
      data: { updateProduct: { publishedAt: expect.any(String) } },
    })
  })

  test('writes a publication to the journal as a return to sale', async () => {
    const id = await createDraft()

    await update(id, { isWithdrawn: false })

    const { rows } = await database.db.$client.query(
      `select action, changes from journal_entries
       where subject_id = $1 order by created_at`,
      [id],
    )

    expect(rows).toMatchObject([
      { action: 'PRODUCT_CREATED' },
      {
        action: 'PRODUCT_CHANGED',
        changes: [{ field: 'IS_WITHDRAWN', before: 'true', after: 'false' }],
      },
    ])
  })

  test('keeps the slug of a draft taken', async () => {
    await createDraft()

    expect(await create()).toMatchObject(
      refusal('VALIDATION_FAILED', { slug: 'TAKEN' }),
    )
  })

  test.each([
    ['only drafts', { isDraft: true }, ['air-max']],
    ['no drafts', { isDraft: false }, ['withdrawn', 'sold']],
    ['all not on sale', { isWithdrawn: true }, ['air-max', 'withdrawn']],
    ['the withdrawn', { isWithdrawn: true, isDraft: false }, ['withdrawn']],
  ])('lists %s for the staff', async (_, input, slugs) => {
    await createProduct(app, cookie, categoryId, { slug: 'sold' })

    const id = await createProduct(app, cookie, categoryId, {
      slug: 'withdrawn',
    })

    await update(id, { isWithdrawn: true })
    await create()

    expect(await sendQuery(app, ADMIN_SLUGS, { input })).toEqual({
      data: {
        adminProducts: {
          total: slugs.length,
          items: slugs.map((slug) => ({ slug })),
        },
      },
    })
  })

  test('the database refuses a product on sale without a date', async () => {
    await createDraft()

    await expect(
      database.db.$client.query('update products set is_withdrawn = false'),
    ).rejects.toMatchObject({ constraint: 'products_published_at_check' })
  })
})
