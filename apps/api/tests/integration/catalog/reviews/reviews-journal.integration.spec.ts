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
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import {
  forgetJournal,
  readEntries,
  registerStaff,
} from '@tests/support/utils/journal.utils'
import {
  createProduct,
  insertCategory,
  registerAdmin,
} from '@tests/support/utils/products.utils'
import {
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

describe('journal of reviews', () => {
  let app: INestApplication
  let database: DatabaseService
  let manager: string
  let buyer: string
  let productId: string
  let reviewId: string

  beforeAll(async () => {
    app = await createAppOnEmptyDatabase()
    database = app.get(DatabaseService)

    const admin = await registerAdmin(app)
    manager = await registerStaff(app, 'm@example.com', 'MANAGER')
    buyer = await registerBuyer(app, BUYER, 'Jane Doe')

    const categoryId = await insertCategory(app, 'Sneakers', 'sneakers')

    productId = await createProduct(app, admin, categoryId)

    await insertOrder(app, BUYER, productId)

    jest.restoreAllMocks()
  })

  beforeEach(async () => {
    acceptEveryCall()

    await database.db.$client.query('delete from reviews')

    reviewId = await createReview(app, buyer, productId)

    await forgetJournal(app)
  })

  afterAll(() => app.close())

  function decide(query: string, version = 1): Promise<unknown> {
    return askAs(app, manager, query, { id: reviewId, input: { version } })
  }

  function edit(): Promise<unknown> {
    const input = { ...REVIEW, text: 'Another text' }

    return askAs(app, buyer, UPDATE_REVIEW, { id: reviewId, input })
  }

  function entry(before: string, after: string): object {
    return {
      id: expect.any(String),
      createdAt: expect.any(String),
      section: 'REVIEWS',
      action: 'REVIEW_STATUS_CHANGED',
      subjectId: reviewId,
      subjectName: 'Air Max',
      author: {
        id: expect.any(String),
        name: 'm@example.com',
        role: 'MANAGER',
      },
      changes: [{ field: 'STATUS', detail: null, before, after }],
    }
  }

  test('records each decision that changes the status', async () => {
    await decide(PUBLISH_REVIEW)
    await decide(REJECT_REVIEW)

    expect(await readEntries(app, manager)).toEqual([
      entry('PUBLISHED', 'REJECTED'),
      entry('PENDING', 'PUBLISHED'),
    ])
  })

  test('records one decision that was taken twice at once', async () => {
    await Promise.all([decide(PUBLISH_REVIEW), decide(PUBLISH_REVIEW)])

    expect(await readEntries(app, manager)).toEqual([
      entry('PENDING', 'PUBLISHED'),
    ])
  })

  test('records nothing when the status stays', async () => {
    await decide(REJECT_REVIEW)
    await forgetJournal(app)

    await decide(REJECT_REVIEW)

    expect(await readEntries(app, manager)).toEqual([])
  })

  test('records nothing of a review that changed or of its author', async () => {
    await edit()

    await decide(PUBLISH_REVIEW)

    expect(await readEntries(app, manager)).toEqual([])
  })

  test('keeps the status when the journal can not be written', async () => {
    await database.db.$client.query(
      'alter table journal_entries add constraint no_entries check (false) not valid',
    )

    const answer = await decide(PUBLISH_REVIEW)

    await database.db.$client.query(
      'alter table journal_entries drop constraint no_entries',
    )

    const { rows } = await database.db.$client.query(
      'select status from reviews',
    )

    expect(answer).toMatchObject({ errors: expect.any(Array) })
    expect(rows).toEqual([{ status: 'PENDING' }])
  })
})
