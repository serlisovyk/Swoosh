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
import { ReviewPhotosRepository } from '@/modules/catalog/reviews/photos'
import { askAs } from '@tests/support/utils/account.utils'
import { createTestApp, sendQuery } from '@tests/support/utils/app.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { refusal } from '@tests/support/utils/cart.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'
import { waitForAllJobs } from '@tests/support/utils/jobs.utils'
import {
  createProduct,
  insertCategory,
  registerAdmin,
  removeProducts,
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
  sendReviewPhoto,
} from '@tests/support/utils/reviews.utils'
import { PNG_FILE } from '@tests/support/utils/sample-files.constants'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const JOB = 'sync-review-photo-sizes'

const BUYER = 'buyer@example.com'

const SIZES = 'sizes { url width height }'

const OWN_PHOTOS = `photos { fileId state ${SIZES} }`

const PUBLIC = `query ($input: ReviewsInput!) {
  reviews(input: $input) { items { photos { ${SIZES} } } }
}`

const MINE = `query ($productId: ID!) {
  myReview(productId: $productId) { review { ${OWN_PHOTOS} } }
}`

const STAFF = `query ($input: AdminReviewsInput!) {
  adminReviews(input: $input) { items { ${OWN_PHOTOS} } }
}`

interface Size {
  url: string
  width: number
  height: number
}

interface PhotoAnswer {
  fileId: string
  state: string
  sizes: Size[]
}

interface HeldReview {
  id: string
  release: () => void
}

interface Answers {
  data: {
    reviews: { items: { photos: PhotoAnswer[] }[] }
    myReview: { review: { photos: PhotoAnswer[] } }
    adminReviews: { items: { photos: PhotoAnswer[] }[] }
  }
}

function isAnswer(value: unknown): value is Answers {
  return typeof value === 'object' && value !== null && 'data' in value
}

function toData(answer: unknown): Answers['data'] {
  if (!isAnswer(answer)) throw new Error('No data in the answer')

  return answer.data
}

describe('photos while a review is checked', () => {
  let app: INestApplication
  let database: DatabaseService
  let admin: string
  let buyer: string
  let productId: string

  beforeAll(async () => {
    const emptyApp = await createTestApp()

    await resetDatabase(emptyApp.get(DatabaseService))

    await emptyApp.close()

    app = await createTestApp()
    database = app.get(DatabaseService)

    admin = await registerAdmin(app)
    buyer = await registerBuyer(app, BUYER, 'Jane Doe')

    jest.restoreAllMocks()
    acceptCaptcha()
  })

  beforeEach(async () => {
    acceptEveryCall()

    await database.db.$client.query('delete from orders')
    await removeProducts(app)
    await database.db.$client.query('delete from files')

    const categoryId = await insertCategory(app, 'Sneakers', 'sneakers')

    productId = await createProduct(app, admin, categoryId)

    await insertOrder(app, BUYER, productId)
  })

  afterAll(async () => {
    await app.close()
  })

  function send(bytes?: Buffer): Promise<string> {
    return sendReviewPhoto(app, buyer, productId, bytes)
  }

  function done(): Promise<void> {
    return waitForAllJobs(database, JOB)
  }

  function write(...photoIds: string[]): Promise<string> {
    return createReview(app, buyer, productId, { photoIds })
  }

  async function findVersion(): Promise<number> {
    const { rows } = await database.db.$client.query<{ version: number }>(
      'select version from reviews',
    )

    return rows[0]?.version ?? 0
  }

  async function findVersionOf(reviewId: string): Promise<number> {
    const { rows } = await database.db.$client.query<{ version: number }>(
      'select version from reviews where id = $1',
      [reviewId],
    )

    return rows[0]?.version ?? 0
  }

  async function moderate(query: string, id: string): Promise<unknown> {
    const input = { version: await findVersion() }

    return askAs(app, admin, query, { id, input })
  }

  async function findPublic(): Promise<PhotoAnswer[][]> {
    const answer = await sendQuery(app, PUBLIC, { input: { productId } })

    return toData(answer).reviews.items.map(({ photos }) => photos)
  }

  async function findMine(): Promise<PhotoAnswer[]> {
    const answer = await askAs(app, buyer, MINE, { productId })

    return toData(answer).myReview.review.photos
  }

  async function findForStaff(cookie: string): Promise<PhotoAnswer[]> {
    const answer = await askAs(app, cookie, STAFF, { input: {} })

    return toData(answer).adminReviews.items.flatMap(({ photos }) => photos)
  }

  async function publishAt(id: string, version: number): Promise<unknown> {
    return askAs(app, admin, PUBLISH_REVIEW, { id, input: { version } })
  }

  async function writeWhileSizesWait(): Promise<HeldReview> {
    const repository = app.get(ReviewPhotosRepository)
    const markReady = repository.markReady.bind(repository)
    const gate = Promise.withResolvers<void>()

    jest
      .spyOn(repository, 'markReady')
      .mockImplementationOnce(async (...args) => {
        await gate.promise

        return markReady(...args)
      })

    const id = await write(await send())

    return { id, release: () => gate.resolve() }
  }

  test('publishes a review only once its photo is ready', async () => {
    const { id, release } = await writeWhileSizesWait()

    const early = await publishAt(id, 1)

    release()
    await done()

    expect(early).toMatchObject(refusal('CONFLICT'))
    expect(await publishAt(id, 1)).toMatchObject({
      errors: [{ extensions: { fields: { version: 'CHANGED' } } }],
    })
    expect(await publishAt(id, 2)).toMatchObject({
      data: { publishReview: { status: 'PUBLISHED' } },
    })
  })

  test('rejects a review whose photo is not ready yet', async () => {
    const { id, release } = await writeWhileSizesWait()

    const answer = await moderate(REJECT_REVIEW, id)

    release()
    await done()

    expect(answer).toMatchObject({
      data: { rejectReview: { status: 'REJECTED' } },
    })
  })

  test.each([
    ['is made', undefined],
    ['can not be made', PNG_FILE],
  ])('refuses a decision made before the photo %s', async (_, bytes) => {
    const reviewId = await write(await send(bytes))

    await done()

    const answer = await askAs(app, admin, PUBLISH_REVIEW, {
      id: reviewId,
      input: { version: 1 },
    })

    expect(answer).toMatchObject({
      errors: [{ extensions: { fields: { version: 'CHANGED' } } }],
    })
    expect(await findVersion()).toBe(2)
  })

  test('keeps a change and the sizes made at the same moment', async () => {
    const reviewId = await write(await send(), await send())

    const answer = await askAs(app, buyer, UPDATE_REVIEW, {
      id: reviewId,
      input: { ...REVIEW, photoIds: [] },
    })

    await done()

    expect(answer).toHaveProperty('data.updateReview.id')
    expect(await findMine()).toEqual([])
  })

  test('keeps the photos and the checks of two reviews apart', async () => {
    const other = await registerBuyer(app, `other-${productId}@example.com`)

    await insertOrder(app, `other-${productId}@example.com`, productId)

    const theirs = await sendReviewPhoto(app, other, productId)
    const mine = await send()

    await createReview(app, other, productId, { photoIds: [theirs] })
    await done()

    await database.db.$client.query(
      "update review_photos set state = 'PENDING'",
    )

    const reviewId = await write(mine)

    await done()

    const version = await findVersionOf(reviewId)

    expect(version).toBe(2)
    expect(
      await askAs(app, admin, PUBLISH_REVIEW, {
        id: reviewId,
        input: { version },
      }),
    ).toMatchObject({ data: { publishReview: { status: 'PUBLISHED' } } })

    const [photos] = await findPublic()
    const listed = await findForStaff(admin)

    expect(photos).toHaveLength(1)
    expect((await findMine()).map(({ fileId }) => fileId)).toEqual([mine])
    expect(listed.map(({ fileId }) => fileId).toSorted()).toEqual(
      [mine, theirs].toSorted(),
    )
  })
})
