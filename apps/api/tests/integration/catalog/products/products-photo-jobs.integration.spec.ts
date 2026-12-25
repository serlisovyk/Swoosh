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
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import { waitForAllJobs, waitForJob } from '@tests/support/utils/jobs.utils'
import type { DescribedPhotoAnswer } from '@tests/support/utils/photo-answers.types'
import {
  countSizeObjects,
  uploadPhoto,
} from '@tests/support/utils/photos.utils'
import {
  PRODUCT_PHOTOS_JOB,
  UPDATE_PRODUCT_PHOTOS,
} from '@tests/support/utils/product-photos.constants'
import {
  findProductPhotos,
  findProductPhotoId,
} from '@tests/support/utils/product-photos.utils'
import {
  createProduct,
  insertCategory,
  registerAdmin,
  removeProducts,
} from '@tests/support/utils/products.utils'
import { PNG_FILE } from '@tests/support/utils/sample-files.constants'

describe('job of the sizes of product photos', () => {
  let app: INestApplication
  let database: DatabaseService
  let storage: StorageService
  let cookie: string
  let categoryId: string
  let productId: string

  beforeAll(async () => {
    app = await createAppOnEmptyDatabase()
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
    return askAs(app, cookie, UPDATE_PRODUCT_PHOTOS, { id, input: { photos } })
  }

  function findPhotos(): Promise<DescribedPhotoAnswer[]> {
    return findProductPhotos(app, cookie)
  }

  test('marks a broken picture as failed, logs why and does not try again', async () => {
    const warn = jest.spyOn(Logger.prototype, 'warn')

    await update([{ fileId: await uploadPhoto(app, PNG_FILE), alt: 'Broken' }])

    await waitForAllJobs(database, PRODUCT_PHOTOS_JOB)

    expect(await findPhotos()).toMatchObject([{ state: 'FAILED', sizes: [] }])
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining(await findProductPhotoId(app)),
      expect.any(Error),
    )
  })

  test('leaves nothing of a photo that is removed while its job runs', async () => {
    const fileId = await uploadPhoto(app)
    const read = storage.read.bind(storage)
    let photoId = ''

    jest.spyOn(storage, 'read').mockImplementationOnce(async (key) => {
      photoId = await findProductPhotoId(app)

      await update([])

      return read(key)
    })

    await update([{ fileId, alt: 'Gone' }])
    await waitForAllJobs(database, PRODUCT_PHOTOS_JOB)

    expect(await countSizeObjects(app, photoId)).toBe(0)
    expect(await findPhotos()).toEqual([])
  })

  test('removes what it wrote for a photo that is gone by the end', async () => {
    const fileId = await uploadPhoto(app)
    const write = storage.write.bind(storage)
    let photoId = ''

    jest.spyOn(storage, 'write').mockImplementationOnce(async (...args) => {
      photoId = await findProductPhotoId(app)

      await database.db.$client.query('delete from product_photos')
      await write(...args)
    })

    await update([{ fileId, alt: 'Gone' }])
    await waitForAllJobs(database, PRODUCT_PHOTOS_JOB)

    expect(photoId).not.toBe('')
    expect(await countSizeObjects(app, photoId)).toBe(0)
  })

  test('tries again when the storage fails', async () => {
    jest.spyOn(storage, 'write').mockRejectedValue(new Error('No storage'))

    await update([{ fileId: await uploadPhoto(app), alt: 'Waits' }])
    await waitForJob(database, PRODUCT_PHOTOS_JOB, 'retry')

    expect(await findPhotos()).toMatchObject([{ state: 'PENDING', sizes: [] }])

    const { rows } = await database.db.$client.query(
      'select retry_limit as "limit" from pgboss.job where name = $1',
      [PRODUCT_PHOTOS_JOB],
    )

    expect(rows).toEqual([{ limit: 20 }])
  })
})
