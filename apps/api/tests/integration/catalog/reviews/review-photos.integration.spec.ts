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
import { StorageService } from '@/common/storage'
import { askAs } from '@tests/support/utils/account.utils'
import { createTestApp, sendQuery } from '@tests/support/utils/app.utils'
import { refusal } from '@tests/support/utils/cart.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'
import { waitForAllJobs } from '@tests/support/utils/jobs.utils'
import { countSizeObjects } from '@tests/support/utils/photos.utils'
import { UNKNOWN_ID } from '@tests/support/utils/products.constants'
import {
  createProduct,
  insertCategory,
  registerAdmin,
  removeProducts,
} from '@tests/support/utils/products.utils'
import {
  CREATE_REVIEW,
  CREATE_REVIEW_UPLOAD,
  DELETE_REVIEW,
  FINISH_REVIEW_UPLOAD,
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
import { putFile } from '@tests/support/utils/storage.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const JOB = 'sync-review-photo-sizes'

const JOB_TIMEOUT_MS = 30_000

const BUYER = 'buyer@example.com'

const OTHER = 'other@example.com'

interface StoredPhoto {
  id: string
  fileId: string
  position: number
}

interface CreateUploadAnswer {
  data: { createReviewUpload: { id: string; url: string } }
}

function isCreateUploadAnswer(value: unknown): value is CreateUploadAnswer {
  return typeof value === 'object' && value !== null && 'data' in value
}

jest.setTimeout(JOB_TIMEOUT_MS)

describe('photos of a review', () => {
  let app: INestApplication
  let database: DatabaseService
  let admin: string
  let buyer: string
  let other: string
  let stranger: string
  let categoryId: string
  let productId: string

  beforeAll(async () => {
    const emptyApp = await createTestApp()

    await resetDatabase(emptyApp.get(DatabaseService))

    await emptyApp.close()

    app = await createTestApp()
    database = app.get(DatabaseService)

    admin = await registerAdmin(app)
    buyer = await registerBuyer(app, BUYER, 'Jane Doe')
    other = await registerBuyer(app, OTHER)
    stranger = await registerBuyer(app, 'stranger@example.com')

    jest.restoreAllMocks()
  })

  beforeEach(async () => {
    acceptEveryCall()

    await database.db.$client.query('delete from orders')
    await removeProducts(app)
    await database.db.$client.query('delete from files')

    categoryId = await insertCategory(app, 'Sneakers', 'sneakers')
    productId = await createProduct(app, admin, categoryId)

    await insertOrder(app, BUYER, productId)
    await insertOrder(app, OTHER, productId)
  })

  afterAll(async () => {
    await app.close()
  })

  function send(cookie = buyer): Promise<string> {
    return sendReviewPhoto(app, cookie, productId)
  }

  function askUpload(cookie = buyer, id = productId): Promise<unknown> {
    const input = {
      productId: id,
      contentType: 'image/png',
      size: PNG_FILE.length,
    }

    return askAs(app, cookie, CREATE_REVIEW_UPLOAD, { input })
  }

  function write(photoIds: unknown, cookie = buyer): Promise<unknown> {
    const input = { ...REVIEW, productId, photoIds }

    return askAs(app, cookie, CREATE_REVIEW, { input })
  }

  function change(id: string, photoIds?: string[]): Promise<unknown> {
    const input = { ...REVIEW, photoIds }

    return askAs(app, buyer, UPDATE_REVIEW, { id, input })
  }

  async function writeWith(...photoIds: string[]): Promise<string> {
    return createReview(app, buyer, productId, { photoIds })
  }

  async function findPhotos(): Promise<StoredPhoto[]> {
    const { rows } = await database.db.$client.query<StoredPhoto>(
      `select id, file_id as "fileId", position from review_photos
       order by position`,
    )

    return rows
  }

  async function findFileIds(): Promise<string[]> {
    const photos = await findPhotos()

    return photos.map(({ fileId }) => fileId)
  }

  async function findReview(): Promise<object[]> {
    const { rows } = await database.db.$client.query<object>(
      'select version, status from reviews',
    )

    return rows
  }

  async function countRows(table: string): Promise<number | null> {
    const { rowCount } = await database.db.$client.query(`select from ${table}`)

    return rowCount
  }

  function done(): Promise<void> {
    return waitForAllJobs(database, JOB)
  }

  async function countObjects(photos: StoredPhoto[]): Promise<number> {
    const storage = app.get(StorageService)

    const objects = await Promise.all(
      photos.map(({ id }) =>
        storage.readStart(`files/photos/${id}-360.webp`, 1, true),
      ),
    )

    return objects.filter(Boolean).length
  }

  test.each([
    [
      CREATE_REVIEW_UPLOAD,
      { input: { productId: UNKNOWN_ID, contentType: 'image/png', size: 1 } },
    ],
    [FINISH_REVIEW_UPLOAD, { id: UNKNOWN_ID }],
  ])('refuses a guest: %s', async (query, variables) => {
    expect(await sendQuery(app, query, variables)).toMatchObject(
      refusal('UNAUTHORIZED'),
    )
    expect(await countRows('files')).toBe(0)
  })

  test('takes a file only from one who may review or has reviewed', async () => {
    expect(await askUpload(stranger)).toMatchObject(refusal('FORBIDDEN'))

    await createReview(app, buyer, productId)

    expect(await askUpload()).toHaveProperty('data.createReviewUpload.url')
    expect(await askUpload(buyer, UNKNOWN_ID)).toMatchObject(
      refusal('NOT_FOUND'),
    )
  })

  test('takes no file for a withdrawn product without a review', async () => {
    await database.db.$client.query('update products set is_withdrawn = true')

    expect(await askUpload()).toMatchObject(refusal('NOT_FOUND'))
  })

  test('refuses the 11th unused file', async () => {
    for (let count = 0; count < 10; count += 1) await askUpload()

    expect(await askUpload()).toMatchObject(refusal('CONFLICT'))
    expect(await askUpload(other)).toHaveProperty('data')
  })

  test('lets only the owner finish a file', async () => {
    const answer = await askUpload()

    if (!isCreateUploadAnswer(answer)) throw new Error('No upload')

    const { id, url } = answer.data.createReviewUpload

    await putFile(url, PNG_FILE, 'image/png')

    expect(await askAs(app, other, FINISH_REVIEW_UPLOAD, { id })).toMatchObject(
      refusal('NOT_FOUND'),
    )
    expect(await askAs(app, buyer, FINISH_REVIEW_UPLOAD, { id })).toEqual({
      data: { finishReviewUpload: true },
    })
  })

  test('keeps the photos in the order of the list and makes their sizes', async () => {
    const first = await send()
    const second = await send()

    await writeWith(second, first)
    await done()

    expect(await findFileIds()).toEqual([second, first])
    expect(await countObjects(await findPhotos())).toBe(2)
  })

  test('takes 5 photos', async () => {
    const photoIds = []

    for (let count = 0; count < 5; count += 1) photoIds.push(await send())

    await writeWith(...photoIds)

    expect(await countRows('review_photos')).toBe(5)
  })

  test.each([
    [
      'six photos',
      Array.from(
        { length: 6 },
        (_, at) => `0000000${at}-0000-4000-8000-000000000000`,
      ),
      'TOO_LONG',
    ],
    ['one photo twice', [UNKNOWN_ID, UNKNOWN_ID], 'INVALID'],
  ])('refuses %s', async (_, photoIds, code) => {
    expect(await write(photoIds)).toMatchObject({
      errors: [
        {
          extensions: {
            code: 'VALIDATION_FAILED',
            fields: { photoIds: code },
          },
        },
      ],
    })
  })

  test('takes no file of another account', async () => {
    const theirs = await send(other)

    expect(await write([theirs])).toMatchObject(refusal('NOT_FOUND'))
    expect(await countRows('reviews')).toBe(0)
  })

  test('takes a file once and keeps nothing of a refused change', async () => {
    const photoId = await send()
    const reviewId = await writeWith(photoId)

    await done()

    const before = await findReview()

    expect(await change(reviewId, [photoId, UNKNOWN_ID])).toMatchObject(
      refusal('NOT_FOUND'),
    )

    expect(await findReview()).toEqual(before)
    expect(await findFileIds()).toEqual([photoId])
  })

  test('keeps the photos of a change without a list', async () => {
    const photoId = await send()
    const reviewId = await writeWith(photoId)

    await change(reviewId)

    expect(await findFileIds()).toEqual([photoId])
  })

  test('removes what a new list leaves out, from the storage too', async () => {
    const kept = await send()
    const dropped = await send()
    const reviewId = await writeWith(kept, dropped)

    await done()

    const before = await findPhotos()
    const added = await send()

    await change(reviewId, [added, kept])
    await done()

    const gone = before.filter(({ fileId }) => fileId === dropped)

    expect(await findFileIds()).toEqual([added, kept])
    expect(await countObjects(gone)).toBe(0)
    expect(await countObjects(await findPhotos())).toBe(2)
    expect(await change(reviewId, [dropped])).toMatchObject(
      refusal('NOT_FOUND'),
    )
  })

  test('removes the photos with the review', async () => {
    const reviewId = await writeWith(await send())

    await done()

    const [photo] = await findPhotos()

    await askAs(app, buyer, DELETE_REVIEW, { id: reviewId })
    await done()

    expect(await countRows('review_photos')).toBe(0)
    expect(await countSizeObjects(app, photo?.id ?? '')).toBe(0)
    expect(await countObjects(photo ? [photo] : [])).toBe(0)
  })

  test('leaves nothing of a photo removed while its sizes are made', async () => {
    const reviewId = await writeWith(await send())
    const [photo] = await findPhotos()

    await change(reviewId, [])
    await done()

    expect(await countObjects(photo ? [photo] : [])).toBe(0)
  })

  test('refuses the administrator a review file for a product', async () => {
    const photoId = await send()

    const answer = await askAs(
      app,
      admin,
      'mutation ($id: ID!, $input: UpdateProductInput!) { updateProduct(id: $id, input: $input) { id } }',
      {
        id: productId,
        input: { photos: [{ fileId: photoId, alt: 'A pair' }] },
      },
    )

    expect(answer).toMatchObject(refusal('NOT_FOUND'))
    expect(
      await askAs(
        app,
        admin,
        'mutation ($id: ID!) { finishUpload(id: $id) { url } }',
        { id: photoId },
      ),
    ).toMatchObject(refusal('NOT_FOUND'))
  })
})
