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
import { FAVORITES_MAX } from '@swoosh/shared'
import { DatabaseService } from '@/common/database'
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

const PRODUCTS_BY_IDS = `query ($input: ProductsByIdsInput!) {
  productsByIds(input: $input) {
    total
    items { slug }
  }
}`

function found(total: number, ...slugs: string[]): object {
  return {
    data: {
      productsByIds: { total, items: slugs.map((slug) => ({ slug })) },
    },
  }
}

describe('catalog by ids', () => {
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

  function create(slug: string): Promise<string> {
    return createProduct(app, cookie, categoryId, { slug })
  }

  function list(productIds: string[], page: object = {}): Promise<unknown> {
    return sendQuery(app, PRODUCTS_BY_IDS, { input: { productIds, ...page } })
  }

  test('gives anyone the cards in the order of the list', async () => {
    const first = await create('first')
    const second = await create('second')
    const third = await create('third')

    const answer = await list([second, third, first])

    expect(answer).toEqual(found(3, 'second', 'third', 'first'))
  })

  test('skips unknown and withdrawn products', async () => {
    const first = await create('first')
    const withdrawn = await create('withdrawn')

    await database.db.$client.query(
      "update products set is_withdrawn = true where slug = 'withdrawn'",
    )

    const answer = await list([UNKNOWN_ID, withdrawn, first])

    expect(answer).toEqual(found(1, 'first'))
  })

  test('gives one card of an id listed twice or in capital letters', async () => {
    const first = await create('first')
    const second = await create('second')

    const answer = await list([second.toUpperCase(), first, second])

    expect(answer).toEqual(found(2, 'second', 'first'))
  })

  test('gives the cards in pages', async () => {
    const first = await create('first')
    const second = await create('second')
    const third = await create('third')

    const productIds = [third, first, second]

    const firstPage = await list(productIds, { pageSize: 2 })
    const secondPage = await list(productIds, { page: 2, pageSize: 2 })

    expect(firstPage).toEqual(found(3, 'third', 'first'))
    expect(secondPage).toEqual(found(3, 'second'))
  })

  test('gives an empty page for an empty list', async () => {
    await create('first')

    expect(await list([])).toEqual(found(0))
  })

  test('takes as many ids as the favorites of a guest', async () => {
    const productIds = Array<string>(FAVORITES_MAX).fill(UNKNOWN_ID)

    expect(await list(productIds)).toEqual(found(0))
  })

  test.each([
    [
      'too many ids',
      { productIds: Array<string>(FAVORITES_MAX + 1).fill(UNKNOWN_ID) },
      { productIds: 'TOO_LONG' },
    ],
    ['a wrong id', { productIds: ['air-max'] }, { productIds: 'INVALID' }],
    [
      'a page that is too large',
      { productIds: [], pageSize: 101 },
      { pageSize: 'INVALID' },
    ],
  ])('refuses %s', async (_, input, fields) => {
    const answer = await sendQuery(app, PRODUCTS_BY_IDS, { input })

    expect(answer).toMatchObject({
      errors: [{ extensions: { code: 'VALIDATION_FAILED', fields } }],
    })
  })
})
