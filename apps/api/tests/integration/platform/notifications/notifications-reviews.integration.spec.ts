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
import { refusal } from '@tests/support/utils/answers.utils'
import { startWhileLocked } from '@tests/support/utils/database.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import {
  failAfterNotification,
  findEvents,
  forgetNotifications,
} from '@tests/support/utils/notifications.utils'
import {
  createProduct,
  insertCategory,
  registerAdmin,
} from '@tests/support/utils/products.utils'
import {
  CREATE_REVIEW,
  DELETE_REVIEW,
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

function pending(id: string): object {
  return { event: 'REVIEW_PENDING', subjectId: id, subjectName: 'Air Max' }
}

describe('the notifications about reviews', () => {
  let app: INestApplication
  let database: DatabaseService
  let buyer: string
  let productId: string

  beforeAll(async () => {
    app = await createAppOnEmptyDatabase()
    database = app.get(DatabaseService)

    const admin = await registerAdmin(app)

    buyer = await registerBuyer(app, BUYER, 'Jane Doe')

    const categoryId = await insertCategory(app, 'Sneakers', 'sneakers')

    productId = await createProduct(app, admin, categoryId)

    await insertOrder(app, BUYER, productId)

    jest.restoreAllMocks()
  })

  beforeEach(async () => {
    acceptEveryCall()

    await database.db.$client.query('delete from reviews')
    await forgetNotifications(app)
  })

  afterEach(() => void jest.restoreAllMocks())

  afterAll(() => app.close())

  function change(id: string): Promise<unknown> {
    const input = { ...REVIEW, rating: 2 }

    return askAs(app, buyer, UPDATE_REVIEW, { id, input })
  }

  async function moveTo(status: string): Promise<void> {
    await database.db.$client.query('update reviews set status = $1', [status])
  }

  test('tells of a new review by its product', async () => {
    const id = await createReview(app, buyer, productId)

    expect(await findEvents(app)).toEqual([pending(id)])
  })

  test('says nothing of an edit of a review that still waits', async () => {
    const id = await createReview(app, buyer, productId)

    await change(id)

    expect(await findEvents(app)).toEqual([pending(id)])
  })

  test.each(['PUBLISHED', 'REJECTED'])(
    'tells again of an edit of a %s review',
    async (status) => {
      const id = await createReview(app, buyer, productId)
      await moveTo(status)

      await change(id)

      expect(await findEvents(app)).toEqual([pending(id), pending(id)])
    },
  )

  test('tells once of two edits at the same moment', async () => {
    const id = await createReview(app, buyer, productId)
    await moveTo('PUBLISHED')

    await startWhileLocked(
      database,
      'select from reviews for update',
      () => change(id),
      () => change(id),
    )

    expect(await findEvents(app)).toEqual([pending(id), pending(id)])
  })

  test('keeps the event of a deleted review', async () => {
    const id = await createReview(app, buyer, productId)

    await askAs(app, buyer, DELETE_REVIEW, { id })

    expect(await findEvents(app)).toEqual([pending(id)])
  })

  test('leaves no event of a new review that is not saved', async () => {
    failAfterNotification(app)

    const input = { ...REVIEW, productId }

    expect(await askAs(app, buyer, CREATE_REVIEW, { input })).toMatchObject(
      refusal('INTERNAL'),
    )

    expect(await findEvents(app)).toEqual([])
    expect(
      (await database.db.$client.query('select from reviews')).rowCount,
    ).toBe(0)
  })

  test('leaves no event of a change that is not saved', async () => {
    const id = await createReview(app, buyer, productId)
    await moveTo('PUBLISHED')
    failAfterNotification(app)

    expect(await change(id)).toMatchObject(refusal('INTERNAL'))

    expect(await findEvents(app)).toEqual([pending(id)])
  })
})
