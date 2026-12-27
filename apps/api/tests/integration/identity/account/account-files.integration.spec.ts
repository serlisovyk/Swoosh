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
import { StorageService } from '@/common/storage'
import {
  UploadsService,
  toFileKey,
  toUploadKey,
} from '@/modules/platform/uploads'
import { DELETED } from '@tests/support/utils/account-deletion.constants'
import { askAs } from '@tests/support/utils/account.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { startInTurnWhileLocked } from '@tests/support/utils/database.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import { waitForAllJobs } from '@tests/support/utils/jobs.utils'
import { countSizeObjects } from '@tests/support/utils/photos.utils'
import {
  createProduct,
  insertCategory,
  registerAdmin,
  removeProducts,
} from '@tests/support/utils/products.utils'
import {
  CREATE_REVIEW,
  CREATE_REVIEW_UPLOAD,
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

const BUYER = 'buyer@example.com'

const OTHER = 'other@example.com'

const DELETE_ACCOUNT = `mutation {
  deleteAccount(input: { currentPassword: "secret123" })
}`

interface StoredFile {
  key: string
}

interface CreateUploadAnswer {
  data: { createReviewUpload: { url: string } }
}

function isCreateUploadAnswer(value: unknown): value is CreateUploadAnswer {
  return typeof value === 'object' && value !== null && 'data' in value
}

describe('files of a deleted account', () => {
  let app: INestApplication
  let database: DatabaseService
  let admin: string
  let buyer: string
  let categoryId: string
  let productId: string

  beforeAll(async () => {
    app = await createAppOnEmptyDatabase()
    database = app.get(DatabaseService)

    admin = await registerAdmin(app)

    jest.restoreAllMocks()
  })

  beforeEach(async () => {
    acceptCaptcha()
    acceptEveryCall()

    await query('delete from orders')
    await removeProducts(app)
    await query('delete from files')
    await query("delete from users where role <> 'ADMIN'")

    categoryId = await insertCategory(app, 'Sneakers', 'sneakers')
    productId = await createProduct(app, admin, categoryId)

    buyer = await registerBuyer(app, BUYER)

    await insertOrder(app, BUYER, productId)

    await waitForAllJobs(database, 'send-email-confirmation')
  })

  afterEach(async () => {
    await waitForAllJobs(database, JOB)

    jest.restoreAllMocks()
  })

  afterAll(() => app.close())

  function query(text: string): Promise<unknown> {
    return database.db.$client.query(text)
  }

  async function findIds(table: string): Promise<string[]> {
    const { rows } = await database.db.$client.query<{ id: string }>(
      `select id from ${table}`,
    )

    return rows.map(({ id }) => id)
  }

  function remove(): Promise<unknown> {
    return askAs(app, buyer, DELETE_ACCOUNT)
  }

  function send(cookie = buyer): Promise<string> {
    return sendReviewPhoto(app, cookie, productId)
  }

  function writeWith(...photoIds: string[]): Promise<string> {
    return createReview(app, buyer, productId, { photoIds })
  }

  async function sendUnfinished(): Promise<void> {
    const input = {
      productId,
      contentType: 'image/png',
      size: PNG_FILE.length,
    }

    const answer = await askAs(app, buyer, CREATE_REVIEW_UPLOAD, { input })

    if (!isCreateUploadAnswer(answer)) throw new Error('No upload')

    await putFile(answer.data.createReviewUpload.url, PNG_FILE, 'image/png')
  }

  async function findStoredFiles(): Promise<StoredFile[]> {
    const { rows } = await database.db.$client.query<StoredFile>(
      'select key from files',
    )

    return rows
  }

  async function countFileObjects(files: StoredFile[]): Promise<number> {
    const storage = app.get(StorageService)

    const keys = files.flatMap(({ key }) => [toUploadKey(key), toFileKey(key)])

    const objects = await Promise.all(
      keys.map((key) => storage.readStart(key, 1, true)),
    )

    return objects.filter(Boolean).length
  }

  async function countSizes(photoIds: string[]): Promise<number> {
    const counts = await Promise.all(
      photoIds.map((id) => countSizeObjects(app, id, true)),
    )

    return counts.reduce((total, count) => total + count, 0)
  }

  async function runCleanup(): Promise<void> {
    await app.get(UploadsService).removeAbandoned()
  }

  async function runCleanupNextDay(): Promise<void> {
    await query("update files set created_at = now() - interval '2 days'")
    await runCleanup()
  }

  test('removes the reviews and the sizes of their photos at once', async () => {
    await writeWith(await send(), await send())
    await waitForAllJobs(database, JOB)

    const photoIds = await findIds('review_photos')

    expect(await countSizes(photoIds)).toBeGreaterThan(0)

    expect(await remove()).toEqual(DELETED)

    await waitForAllJobs(database, JOB)

    expect(await findIds('reviews')).toEqual([])
    expect(await countSizes(photoIds)).toBe(0)

    await runCleanup()

    expect(await findStoredFiles()).toEqual([])
  })

  test('removes the photos of every review of the account', async () => {
    const otherId = await createProduct(app, admin, categoryId, {
      slug: 'air-force',
    })

    await insertOrder(app, BUYER, otherId)
    await writeWith(await send())
    await createReview(app, buyer, otherId, {
      photoIds: [await sendReviewPhoto(app, buyer, otherId)],
    })
    await waitForAllJobs(database, JOB)

    const photoIds = await findIds('review_photos')

    expect(photoIds).toHaveLength(2)

    await remove()
    await waitForAllJobs(database, JOB)
    await runCleanup()

    expect(await countSizes(photoIds)).toBe(0)
    expect(await findStoredFiles()).toEqual([])
  })

  test('leaves nothing of a photo whose sizes are being made', async () => {
    await writeWith(await send())

    const photoIds = await findIds('review_photos')
    const files = await findStoredFiles()

    await remove()
    await waitForAllJobs(database, JOB)
    await runCleanup()

    expect(await countSizes(photoIds)).toBe(0)
    expect(await countFileObjects(files)).toBe(0)
  })

  test('leaves files never put into a review to the daily cleanup', async () => {
    await send()
    await sendUnfinished()

    const files = await findStoredFiles()

    expect(await countFileObjects(files)).toBe(2)

    await remove()
    await runCleanupNextDay()

    expect(await countFileObjects(files)).toBe(0)
    expect(await findStoredFiles()).toEqual([])
  })

  test('leaves the reviews and photos of others', async () => {
    const other = await registerBuyer(app, OTHER)

    await insertOrder(app, OTHER, productId)
    await createReview(app, other, productId, {
      photoIds: [await send(other)],
    })
    await waitForAllJobs(database, JOB)

    await remove()
    await waitForAllJobs(database, JOB)
    await runCleanupNextDay()

    const photoIds = await findIds('review_photos')

    expect(await findIds('reviews')).toHaveLength(1)
    expect(await countSizes(photoIds)).toBeGreaterThan(0)
  })

  test('removes a review that is being written at that moment', async () => {
    const input = { ...REVIEW, productId, photoIds: [await send()] }
    const files = await findStoredFiles()

    const results = await startInTurnWhileLocked(
      database,
      'select from files for update',
      () => askAs(app, buyer, CREATE_REVIEW, { input }),
      remove,
    )

    await waitForAllJobs(database, JOB)
    await runCleanup()

    expect(results).toMatchObject([
      { value: { data: { createReview: { status: 'PENDING' } } } },
      { value: DELETED },
    ])
    expect(await findStoredFiles()).toEqual([])
    expect(await countFileObjects(files)).toBe(0)
  })

  test('removes a photo that is being added at that moment', async () => {
    const id = await writeWith()
    const input = { ...REVIEW, photoIds: [await send()] }
    const files = await findStoredFiles()

    const results = await startInTurnWhileLocked(
      database,
      'select from files for update',
      () => askAs(app, buyer, UPDATE_REVIEW, { id, input }),
      remove,
    )

    await waitForAllJobs(database, JOB)
    await runCleanup()

    expect(results).toMatchObject([
      { value: { data: { updateReview: { id } } } },
      { value: DELETED },
    ])
    expect(await findStoredFiles()).toEqual([])
    expect(await countFileObjects(files)).toBe(0)
  })
})
