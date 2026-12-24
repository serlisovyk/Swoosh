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
import { resetDatabase } from '@tests/support/utils/database.utils'
import { UNKNOWN_ID } from '@tests/support/utils/products.constants'
import {
  createProduct,
  insertCategory,
  registerAdmin,
} from '@tests/support/utils/products.utils'
import { REVIEWS } from '@tests/support/utils/reviews.constants'
import {
  createReview,
  insertOrder,
  registerBuyer,
} from '@tests/support/utils/reviews.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const AUTHORS = [
  ['first@example.com', 'Jane Doe', 3],
  ['second@example.com', 'Alice', 5],
  ['third@example.com', null, 1],
  ['fourth@example.com', 'John Smith', 5],
] as const

function listed(total: number, ...texts: string[]): object {
  return {
    data: { reviews: { total, items: texts.map((text) => ({ text })) } },
  }
}

describe('the open list of reviews', () => {
  let app: INestApplication
  let database: DatabaseService
  let productId: string
  let otherProductId: string

  beforeAll(async () => {
    app = await createTestApp()
    database = app.get(DatabaseService)

    await resetDatabase(database)

    const admin = await registerAdmin(app)

    const categoryId = await insertCategory(app, 'Sneakers', 'sneakers')

    productId = await createProduct(app, admin, categoryId)
    otherProductId = await createProduct(app, admin, categoryId, {
      name: 'Forum',
      slug: 'forum',
    })

    for (const [index, [email, name, rating]] of AUTHORS.entries()) {
      const cookie = await registerBuyer(app, email, name)

      await insertOrder(app, email, productId)
      await createReview(app, cookie, productId, {
        rating,
        text: `text ${index + 1}`,
      })
    }

    jest.restoreAllMocks()
  })

  beforeEach(async () => {
    acceptEveryCall()

    await database.db.$client.query("update reviews set status = 'PUBLISHED'")
    await database.db.$client.query('update products set is_withdrawn = false')
  })

  afterAll(async () => {
    await app.close()
  })

  function list(input: object = {}): Promise<unknown> {
    return sendQuery(app, REVIEWS, { input: { productId, ...input } })
  }

  test.each([
    [undefined, ['text 4', 'text 3', 'text 2', 'text 1']],
    ['NEWEST', ['text 4', 'text 3', 'text 2', 'text 1']],
    ['HIGHEST_RATING', ['text 4', 'text 2', 'text 1', 'text 3']],
    ['LOWEST_RATING', ['text 3', 'text 1', 'text 4', 'text 2']],
  ])('sorts by %s', async (sort, texts) => {
    expect(await list({ sort })).toMatchObject(listed(4, ...texts))
  })

  test('gives a guest the short names and nothing of the account', async () => {
    const answer = await list()

    expect(answer).toMatchObject({
      data: {
        reviews: {
          items: [
            { authorName: 'John S.' },
            { authorName: null },
            { authorName: 'Alice' },
            { authorName: 'Jane D.' },
          ],
        },
      },
    })
    expect(JSON.stringify(answer)).not.toMatch(/example\.com|Doe|Smith/)
  })

  test.each(['authorEmail', 'status', 'userId'])(
    'has no field %s in a review',
    async (field) => {
      const query = REVIEWS.replace('authorName', `authorName ${field}`)

      expect(
        await sendQuery(app, query, { input: { productId } }),
      ).toMatchObject({ errors: [{ extensions: { code: 'BAD_REQUEST' } }] })
    },
  )

  test('shows the published ones only', async () => {
    await database.db.$client.query(
      "update reviews set status = 'PENDING' where text = 'text 1'",
    )
    await database.db.$client.query(
      "update reviews set status = 'REJECTED' where text = 'text 2'",
    )

    expect(await list()).toMatchObject(listed(2, 'text 4', 'text 3'))
  })

  test('gives the reviews of the asked product only', async () => {
    expect(await list({ productId: otherProductId })).toEqual(listed(0))
  })

  test('takes pages', async () => {
    expect(await list({ page: 2, pageSize: 3 })).toMatchObject(
      listed(4, 'text 1'),
    )
    expect(await list({ page: 3, pageSize: 3 })).toEqual(listed(4))
  })

  test('is empty for a withdrawn and for an unknown product', async () => {
    expect(await list({ productId: UNKNOWN_ID })).toEqual(listed(0))

    await database.db.$client.query('update products set is_withdrawn = true')

    expect(await list()).toEqual(listed(0))
  })

  test.each([{ productId: 'not-an-id' }, { pageSize: 101 }])(
    'refuses a wrong input: %j',
    async (input) => {
      expect(await list(input)).toMatchObject({
        errors: [{ extensions: { code: 'VALIDATION_FAILED' } }],
      })
    },
  )
})
