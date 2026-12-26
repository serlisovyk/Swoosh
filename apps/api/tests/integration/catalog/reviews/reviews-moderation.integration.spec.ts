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
import { sendQuery } from '@tests/support/utils/app.utils'
import { startWhileLocked } from '@tests/support/utils/database.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import { UNKNOWN_ID } from '@tests/support/utils/products.constants'
import {
  createProduct,
  insertCategory,
  registerAdmin,
} from '@tests/support/utils/products.utils'
import {
  ADMIN_REVIEWS,
  PUBLISH_REVIEW,
  REJECT_REVIEW,
  REVIEW,
  UPDATE_REVIEW,
} from '@tests/support/utils/reviews.constants'
import {
  createReview,
  insertOrder,
  registerBuyer,
} from '@tests/support/utils/reviews.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const BUYER = 'buyer@example.com'

const OTHER = 'other@example.com'

function listed(total: number, ...items: object[]): object {
  return { data: { adminReviews: { total, items } } }
}

describe('checking of reviews', () => {
  let app: INestApplication
  let database: DatabaseService
  let admin: string
  let manager: string
  let buyer: string
  let other: string
  let productId: string
  let reviewId: string

  beforeAll(async () => {
    app = await createAppOnEmptyDatabase()
    database = app.get(DatabaseService)

    admin = await registerAdmin(app)
    manager = await registerBuyer(app, 'manager@example.com')
    buyer = await registerBuyer(app, BUYER, 'Jane Doe')
    other = await registerBuyer(app, OTHER)

    await database.db.$client.query(
      "update users set role = 'MANAGER' where email = 'manager@example.com'",
    )

    const categoryId = await insertCategory(app, 'Sneakers', 'sneakers')

    productId = await createProduct(app, admin, categoryId)

    await insertOrder(app, BUYER, productId)
    await insertOrder(app, OTHER, productId)

    jest.restoreAllMocks()
  })

  beforeEach(async () => {
    acceptEveryCall()

    await database.db.$client.query('delete from reviews')

    reviewId = await createReview(app, buyer, productId)
  })

  afterAll(async () => {
    await app.close()
  })

  function list(input: object = {}, cookie = admin): Promise<unknown> {
    return askAs(app, cookie, ADMIN_REVIEWS, { input })
  }

  function publish(
    version = 1,
    cookie = admin,
    id = reviewId,
  ): Promise<unknown> {
    return askAs(app, cookie, PUBLISH_REVIEW, { id, input: { version } })
  }

  function reject(
    version = 1,
    cookie = admin,
    id = reviewId,
  ): Promise<unknown> {
    return askAs(app, cookie, REJECT_REVIEW, { id, input: { version } })
  }

  function edit(): Promise<unknown> {
    const input = { ...REVIEW, text: 'Another text' }

    return askAs(app, buyer, UPDATE_REVIEW, { id: reviewId, input })
  }

  async function storedStatus(): Promise<unknown> {
    const { rows } = await database.db.$client.query<{ status: string }>(
      'select status from reviews where id = $1',
      [reviewId],
    )

    return rows[0]?.status
  }

  test.each([
    [ADMIN_REVIEWS, { input: {} }],
    [PUBLISH_REVIEW, { id: UNKNOWN_ID, input: { version: 1 } }],
    [REJECT_REVIEW, { id: UNKNOWN_ID, input: { version: 1 } }],
  ])('refuses a guest and a buyer: %s', async (query, variables) => {
    expect(await sendQuery(app, query, variables)).toMatchObject(
      refusal('UNAUTHORIZED'),
    )
    expect(await askAs(app, buyer, query, variables)).toMatchObject(
      refusal('FORBIDDEN'),
    )
  })

  test.each(['admin', 'manager'])(
    'gives the %s the full name and the email of the author',
    async (role) => {
      const cookie = role === 'admin' ? admin : manager

      expect(await list({}, cookie)).toEqual(
        listed(1, {
          id: reviewId,
          status: 'PENDING',
          version: 1,
          authorName: 'Jane Doe',
          authorEmail: BUYER,
          product: { name: 'Air Max', slug: 'air-max' },
        }),
      )
    },
  )

  test('lists by status and pages, the latest written or edited first', async () => {
    const second = await createReview(app, other, productId)

    expect(await list()).toMatchObject(
      listed(2, { id: second }, { id: reviewId }),
    )

    await edit()

    expect(await list()).toMatchObject(
      listed(2, { id: reviewId }, { id: second }),
    )
    expect(await list({ page: 2, pageSize: 1 })).toMatchObject(
      listed(2, { id: second }),
    )

    await publish(2)

    expect(await list({ status: 'PENDING' })).toMatchObject(
      listed(1, { id: second }),
    )
    expect(await list({ status: 'PUBLISHED' })).toMatchObject(
      listed(1, { id: reviewId }),
    )
    expect(await list({ status: 'REJECTED' })).toEqual(listed(0))
  })

  test('publishes and rejects a review in any status', async () => {
    const published = {
      data: {
        publishReview: { id: reviewId, status: 'PUBLISHED', version: 1 },
      },
    }

    expect(await publish()).toEqual(published)
    expect(await publish(1, manager)).toEqual(published)
    expect(await reject(1, manager)).toMatchObject({
      data: { rejectReview: { status: 'REJECTED', version: 1 } },
    })
    expect(await publish()).toEqual(published)
  })

  test.each([
    ['publishes', publish],
    ['rejects', reject],
  ])(
    'neither publishes nor rejects a text that changed: %s',
    async (_name, decide) => {
      await edit()

      expect(await decide(1)).toMatchObject(
        refusal('VALIDATION_FAILED', { version: 'CHANGED' }),
      )
      expect(await storedStatus()).toBe('PENDING')
    },
  )

  test('does not publish a text edited at the same moment', async () => {
    const [result] = await startWhileLocked(
      database,
      "update reviews set version = version + 1, text = 'Unseen'",
      () => publish(),
    )

    expect(result).toMatchObject({
      value: refusal('VALIDATION_FAILED', { version: 'CHANGED' }),
    })
    expect(await storedStatus()).toBe('PENDING')
  })

  test('answers that an unknown review is not found', async () => {
    expect(await publish(1, admin, UNKNOWN_ID)).toMatchObject(
      refusal('NOT_FOUND'),
    )
    expect(await reject(1, admin, UNKNOWN_ID)).toMatchObject(
      refusal('NOT_FOUND'),
    )
  })

  test('refuses a version below 1', async () => {
    expect(await publish(0)).toMatchObject({
      errors: [{ extensions: { code: 'VALIDATION_FAILED' } }],
    })
  })

  test('refuses a version that no GraphQL Int holds', async () => {
    expect(await publish(2_147_483_648)).toMatchObject({
      errors: [{ extensions: { code: 'BAD_REQUEST' } }],
    })
    expect(await storedStatus()).toBe('PENDING')
  })
})
