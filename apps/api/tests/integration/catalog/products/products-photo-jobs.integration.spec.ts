import { Logger, type INestApplication } from '@nestjs/common'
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
import { askAs } from '@tests/support/utils/account.utils'
import { createTestApp } from '@tests/support/utils/app.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'
import { waitForAllJobs, waitForJob } from '@tests/support/utils/jobs.utils'
import {
  countSizeObjects,
  uploadPhoto,
} from '@tests/support/utils/photos.utils'
import {
  createProduct,
  insertCategory,
  registerAdmin,
  removeProducts,
} from '@tests/support/utils/products.utils'
import { PNG_FILE } from '@tests/support/utils/sample-files.constants'

const JOB = 'sync-photo-sizes'

const PHOTOS = 'photos { fileId alt state sizes { url width height } }'

const UPDATE = `mutation ($id: ID!, $input: UpdateProductInput!) {
  updateProduct(id: $id, input: $input) { ${PHOTOS} }
}`

const PRODUCT = `query { product(slug: "air-max") { ${PHOTOS} } }`

interface PhotoAnswer {
  fileId: string
  alt: string
  state: string
  sizes: { url: string; width: number; height: number }[]
}

interface ProductAnswer {
  data: { product: { photos: PhotoAnswer[] } }
}

function isProductAnswer(value: unknown): value is ProductAnswer {
  return typeof value === 'object' && value !== null && 'data' in value
}

describe('job of the sizes of product photos', () => {
  let app: INestApplication
  let database: DatabaseService
  let storage: StorageService
  let cookie: string
  let categoryId: string
  let productId: string

  beforeAll(async () => {
    const emptyApp = await createTestApp()

    await resetDatabase(emptyApp.get(DatabaseService))

    await emptyApp.close()

    app = await createTestApp()
    database = app.get(DatabaseService)
    storage = app.get(StorageService)
    cookie = await registerAdmin(app)

    jest.restoreAllMocks()
  })

  beforeEach(async () => {
    await removeProducts(app)

    await database.db.$client.query('delete from files')
    await database.db.$client.query('delete from pgboss.job')

    categoryId = await insertCategory(app, 'Shoes', 'shoes')
    productId = await createProduct(app, cookie, categoryId)
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  afterAll(async () => {
    await database.db.$client.query('delete from pgboss.job')

    await app.close()
  })

  function update(photos: unknown, id = productId): Promise<unknown> {
    return askAs(app, cookie, UPDATE, { id, input: { photos } })
  }

  async function findPhotos(): Promise<PhotoAnswer[]> {
    const answer = await askAs(app, cookie, PRODUCT)

    if (!isProductAnswer(answer)) throw new Error('No product in the answer')

    return answer.data.product.photos
  }

  async function findPhotoId(): Promise<string> {
    const { rows } = await database.db.$client.query<{ id: string }>(
      'select id from product_photos',
    )

    return rows[0]?.id ?? ''
  }

  test('marks a broken picture as failed, logs why and does not try again', async () => {
    const warn = jest.spyOn(Logger.prototype, 'warn')

    await update([{ fileId: await uploadPhoto(app, PNG_FILE), alt: 'Broken' }])

    await waitForAllJobs(database, JOB)

    expect(await findPhotos()).toMatchObject([{ state: 'FAILED', sizes: [] }])
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining(await findPhotoId()),
      expect.any(Error),
    )
  })

  test('leaves nothing of a photo that is removed while its job runs', async () => {
    const fileId = await uploadPhoto(app)
    const read = storage.read.bind(storage)
    let photoId = ''

    jest.spyOn(storage, 'read').mockImplementationOnce(async (key) => {
      photoId = await findPhotoId()

      await update([])

      return read(key)
    })

    await update([{ fileId, alt: 'Gone' }])
    await waitForAllJobs(database, JOB)

    expect(await countSizeObjects(app, photoId)).toBe(0)
    expect(await findPhotos()).toEqual([])
  })

  test('removes what it wrote for a photo that is gone by the end', async () => {
    const fileId = await uploadPhoto(app)
    const write = storage.write.bind(storage)
    let photoId = ''

    jest.spyOn(storage, 'write').mockImplementationOnce(async (...args) => {
      photoId = await findPhotoId()

      await database.db.$client.query('delete from product_photos')
      await write(...args)
    })

    await update([{ fileId, alt: 'Gone' }])
    await waitForAllJobs(database, JOB)

    expect(photoId).not.toBe('')
    expect(await countSizeObjects(app, photoId)).toBe(0)
  })

  test('tries again when the storage fails', async () => {
    jest.spyOn(storage, 'write').mockRejectedValue(new Error('No storage'))

    await update([{ fileId: await uploadPhoto(app), alt: 'Waits' }])
    await waitForJob(database, JOB, 'retry')

    expect(await findPhotos()).toMatchObject([{ state: 'PENDING', sizes: [] }])

    const { rows } = await database.db.$client.query(
      'select retry_limit as "limit" from pgboss.job where name = $1',
      [JOB],
    )

    expect(rows).toEqual([{ limit: 20 }])
  })
})
