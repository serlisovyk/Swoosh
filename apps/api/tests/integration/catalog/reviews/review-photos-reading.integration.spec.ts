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
import sharp from 'sharp'
import { DatabaseService } from '@/common/database'
import { StorageService } from '@/common/storage'
import { ReviewPhotosRepository } from '@/modules/catalog/reviews/photos/review-photos.repository'
import { ReviewsRepository } from '@/modules/catalog/reviews/reviews.repository'
import { askAs } from '@tests/support/utils/account.utils'
import { createTestApp, sendQuery } from '@tests/support/utils/app.utils'
import { refusal } from '@tests/support/utils/cart.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'
import { createCameraPicture } from '@tests/support/utils/image.utils'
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

const JOB_TIMEOUT_MS = 30_000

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

async function findStatuses(urls: string[]): Promise<number[]> {
  const answers = await Promise.all(urls.map((url) => fetch(url)))

  return answers.map(({ status }) => status)
}

jest.setTimeout(JOB_TIMEOUT_MS)

describe('photos in the lists of reviews', () => {
  let app: INestApplication
  let database: DatabaseService
  let admin: string
  let manager: string
  let buyer: string
  let productId: string

  beforeAll(async () => {
    const emptyApp = await createTestApp()

    await resetDatabase(emptyApp.get(DatabaseService))

    await emptyApp.close()

    app = await createTestApp()
    database = app.get(DatabaseService)

    admin = await registerAdmin(app)
    manager = await registerBuyer(app, 'manager@example.com')
    buyer = await registerBuyer(app, BUYER, 'Jane Doe')

    await database.db.$client.query(
      "update users set role = 'MANAGER' where email = 'manager@example.com'",
    )

    jest.restoreAllMocks()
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

  async function writeReady(): Promise<string> {
    const reviewId = await write(await send())

    await done()

    return reviewId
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

  test('gives anyone the photos of a published review, without the data of the shot', async () => {
    const picture = await createCameraPicture(800, 400)
    const source = await sharp(picture).metadata()
    const reviewId = await writeReady()

    await moderate(PUBLISH_REVIEW, reviewId)

    const [photos = []] = await findPublic()
    const sizes = photos.flatMap((photo) => photo.sizes)
    const made = await Promise.all(
      sizes.map(async ({ url }) => {
        const answer = await fetch(url)

        return sharp(await answer.arrayBuffer()).metadata()
      }),
    )

    expect(source.exif?.toString('hex')).toMatch(/8825|2588/)
    expect(made).toHaveLength(3)
    expect(
      made.flatMap(({ exif, xmp, orientation }) => [exif, xmp, orientation]),
    ).toEqual(Array.from({ length: 9 }))
    expect(sizes.map(({ width }) => width)).toEqual([360, 400, 400])
  })

  test('leaves no original in either bucket', async () => {
    await writeReady()

    const storage = app.get(StorageService)
    const { rows } = await database.db.$client.query<{ key: string }>(
      'select key from files',
    )
    const key = `files/${rows[0]?.key}`

    const objects = await Promise.all([
      storage.readStart(key, 1),
      storage.readStart(key, 1, true),
    ])

    expect(objects.filter(Boolean)).toHaveLength(0)
  })

  test('refuses the address of a size without its signature', async () => {
    await writeReady()

    const [photo] = await findMine()
    const urls = photo?.sizes.map(({ url }) => url) ?? []
    const unsigned = urls.map((url) => url.split('?')[0] ?? '')

    expect(await findStatuses(urls)).toEqual([200, 200, 200])
    expect(await findStatuses(unsigned)).toEqual([403, 403, 403])
  })

  test('gives a stranger nothing of a review that is not published', async () => {
    const reviewId = await writeReady()

    expect(await findPublic()).toEqual([])

    await moderate(PUBLISH_REVIEW, reviewId)

    expect(await findPublic()).toHaveLength(1)

    await askAs(app, buyer, UPDATE_REVIEW, { id: reviewId, input: REVIEW })

    expect(await findPublic()).toEqual([])

    await moderate(REJECT_REVIEW, reviewId)

    expect(await findPublic()).toEqual([])
  })

  test('gives no photo of a review edited while the list was read', async () => {
    const reviewId = await writeReady()

    await moderate(PUBLISH_REVIEW, reviewId)

    const added = await send()
    const repository = app.get(ReviewsRepository)
    const findPage = repository.findPublishedPage.bind(repository)

    jest
      .spyOn(repository, 'findPublishedPage')
      .mockImplementationOnce(async (...args) => {
        const page = await findPage(...args)
        const input = { ...REVIEW, photoIds: [added] }

        await askAs(app, buyer, UPDATE_REVIEW, { id: reviewId, input })
        await done()

        return page
      })

    expect(await findPublic()).toEqual([[]])
  })

  test('gives the author and the staff every photo with its state', async () => {
    const ready = await send()
    const broken = await send(PNG_FILE)

    await write(ready, broken)
    await done()

    const expected = [
      { fileId: ready, state: 'READY', sizes: expect.any(Array) },
      { fileId: broken, state: 'FAILED', sizes: [] },
    ]

    expect(await findMine()).toEqual(expected)
    expect(await findForStaff(admin)).toEqual(expected)
    expect(await findForStaff(manager)).toEqual(expected)
  })

  test('leaves a broken photo out of the open list', async () => {
    const reviewId = await write(await send(PNG_FILE), await send())

    await done()
    await moderate(PUBLISH_REVIEW, reviewId)

    const [photos] = await findPublic()

    expect(photos?.map(({ sizes }) => sizes.length)).toEqual([3])
  })

  test('answers a change with the photos of the review', async () => {
    const reviewId = await writeReady()
    const added = await send()
    const [kept] = await findMine()

    const query = `mutation ($id: ID!, $input: ReviewInput!) {
      updateReview(id: $id, input: $input) { photos { fileId state } }
    }`
    const input = { ...REVIEW, photoIds: [kept?.fileId, added] }

    expect(await askAs(app, buyer, query, { id: reviewId, input })).toEqual({
      data: {
        updateReview: {
          photos: [
            { fileId: kept?.fileId, state: 'READY' },
            { fileId: added, state: 'PENDING' },
          ],
        },
      },
    })
  })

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
