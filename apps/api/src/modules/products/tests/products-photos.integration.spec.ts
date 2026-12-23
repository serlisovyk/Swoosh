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
import sharp from 'sharp'
import { PRODUCT_PHOTOS_MAX } from '@swoosh/shared'
import { DatabaseService } from '@/common/database'
import { StorageService } from '@/common/storage'
import { UploadsService } from '@/modules/uploads'
import { askAs } from '@/tests/utils/account.utils'
import { createTestApp } from '@/tests/utils/app.utils'
import { resetDatabase } from '@/tests/utils/database.utils'
import { createCameraPicture } from '@/tests/utils/image.utils'
import { waitForAllJobs, waitForJob } from '@/tests/utils/jobs.utils'
import { UNKNOWN_ID } from '@/tests/utils/products.constants'
import {
  createProduct,
  insertCategory,
  registerAdmin,
  removeProducts,
} from '@/tests/utils/products.utils'
import { PNG_FILE } from '@/tests/utils/sample-files.constants'
import { putFile } from '@/tests/utils/storage.utils'

const JOB_TIMEOUT_MS = 30_000

const JOB = 'sync-photo-sizes'

const PHOTOS = 'photos { fileId alt state sizes { url width height } }'

const UPDATE = `mutation ($id: ID!, $input: UpdateProductInput!) {
  updateProduct(id: $id, input: $input) { ${PHOTOS} }
}`

const PRODUCT = `query { product(slug: "air-max") { ${PHOTOS} } }`

const ADMIN_PRODUCTS = `query {
  adminProducts(input: {}) { items { ${PHOTOS} } }
}`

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

function refusal(extensions: object): object {
  return { data: null, errors: [{ extensions }] }
}

jest.setTimeout(JOB_TIMEOUT_MS)

describe('photos of products', () => {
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

  async function uploadFile(bytes?: Buffer): Promise<string> {
    const uploads = app.get(UploadsService)
    const picture = bytes ?? (await createCameraPicture(800, 400))
    const contentType = bytes ? 'image/png' : 'image/jpeg'

    const { id, url } = await uploads.createUpload({
      contentType,
      size: picture.length,
    })

    await putFile(url, Uint8Array.from(picture), contentType)
    await uploads.finishUpload(id)

    return id
  }

  function update(photos: unknown, id = productId): Promise<unknown> {
    return askAs(app, cookie, UPDATE, { id, input: { photos } })
  }

  async function findPhotos(): Promise<PhotoAnswer[]> {
    const answer = await askAs(app, cookie, PRODUCT)

    if (!isProductAnswer(answer)) throw new Error('No product in the answer')

    return answer.data.product.photos
  }

  async function findFileStates(): Promise<unknown> {
    const { rows } = await database.db.$client.query<{
      id: string
      state: string
    }>('select id, state from files')

    return Object.fromEntries(rows.map(({ id, state }) => [id, state]))
  }

  async function findPhotoId(): Promise<string> {
    const { rows } = await database.db.$client.query<{ id: string }>(
      'select id from product_photos',
    )

    return rows[0]?.id ?? ''
  }

  async function countJobs(): Promise<number | null> {
    const { rowCount } = await database.db.$client.query(
      'select from pgboss.job where name = $1',
      [JOB],
    )

    return rowCount
  }

  async function countSizeObjects(photoId: string): Promise<number> {
    const objects = await Promise.all(
      [360, 768, 1920].map((width) =>
        storage.readStart(`files/photos/${photoId}-${width}.webp`, 1),
      ),
    )

    return objects.filter(Boolean).length
  }

  test('shows the photos in order while their sizes are being made', async () => {
    const first = await uploadFile()
    const second = await uploadFile()

    const answer = await update([
      { fileId: first, alt: '  From the side  ' },
      { fileId: second, alt: 'From above' },
    ])

    expect(answer).toEqual({
      data: {
        updateProduct: {
          photos: [
            {
              fileId: first,
              alt: 'From the side',
              state: 'PENDING',
              sizes: [],
            },
            { fileId: second, alt: 'From above', state: 'PENDING', sizes: [] },
          ],
        },
      },
    })
    expect(await findFileStates()).toEqual({
      [first]: 'USED',
      [second]: 'USED',
    })

    await waitForAllJobs(database, JOB)
  })

  test('gives the addresses, widths and heights of ready sizes', async () => {
    await update([{ fileId: await uploadFile(), alt: 'From the side' }])

    await waitForAllJobs(database, JOB)

    const [photo] = await findPhotos()

    expect(photo?.state).toBe('READY')
    expect(photo?.sizes.map(({ width, height }) => [width, height])).toEqual([
      [360, 720],
      [400, 800],
      [400, 800],
    ])

    const response = await fetch(photo?.sizes[0]?.url ?? '')
    const made = await sharp(await response.arrayBuffer()).metadata()

    expect(response.headers.get('content-type')).toBe('image/webp')
    expect(made.width).toBe(360)
    expect(made.exif).toBeUndefined()

    expect(await askAs(app, cookie, ADMIN_PRODUCTS)).toEqual({
      data: { adminProducts: { items: [{ photos: [photo] }] } },
    })
  })

  test('marks a broken picture as failed, logs why and does not try again', async () => {
    const warn = jest.spyOn(Logger.prototype, 'warn')

    await update([{ fileId: await uploadFile(PNG_FILE), alt: 'Broken' }])

    await waitForAllJobs(database, JOB)

    expect(await findPhotos()).toMatchObject([{ state: 'FAILED', sizes: [] }])
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining(await findPhotoId()),
      expect.any(Error),
    )
  })

  test('keeps the sizes of a photo that gets another place and description', async () => {
    const first = await uploadFile()
    const second = await uploadFile()

    await update([
      { fileId: first, alt: 'First' },
      { fileId: second, alt: 'Second' },
    ])
    await waitForAllJobs(database, JOB)

    const [one, two] = await findPhotos()
    const jobs = await countJobs()

    await update([
      { fileId: second, alt: 'Main' },
      { fileId: first, alt: 'First' },
    ])

    expect(await findPhotos()).toEqual([{ ...two, alt: 'Main' }, one])
    expect(await countJobs()).toBe(jobs)
  })

  test('leaves the photos of an edit without them', async () => {
    const fileId = await uploadFile()

    await update([{ fileId, alt: 'Stays' }])
    await askAs(app, cookie, UPDATE, { id: productId, input: { isHit: false } })

    expect(await findPhotos()).toMatchObject([{ fileId, alt: 'Stays' }])

    await waitForAllJobs(database, JOB)
  })

  test('removes the sizes of a replaced photo and gives its file back', async () => {
    const old = await uploadFile()
    const next = await uploadFile()

    await update([{ fileId: old, alt: 'Old' }])
    await waitForAllJobs(database, JOB)

    const oldPhotoId = await findPhotoId()

    await update([{ fileId: next, alt: 'New' }])
    await waitForAllJobs(database, JOB)

    expect(await countSizeObjects(oldPhotoId)).toBe(0)
    expect(await findFileStates()).toEqual({ [old]: 'READY', [next]: 'USED' })
    expect(await findPhotos()).toMatchObject([{ fileId: next }])

    await update([])
    await waitForAllJobs(database, JOB)

    expect(await findPhotos()).toEqual([])
    expect(await findFileStates()).toEqual({ [old]: 'READY', [next]: 'READY' })
  })

  test('leaves nothing of a photo that is removed while its job runs', async () => {
    const fileId = await uploadFile()
    const read = storage.read.bind(storage)
    let photoId = ''

    jest.spyOn(storage, 'read').mockImplementationOnce(async (key) => {
      photoId = await findPhotoId()

      await update([])

      return read(key)
    })

    await update([{ fileId, alt: 'Gone' }])
    await waitForAllJobs(database, JOB)

    expect(await countSizeObjects(photoId)).toBe(0)
    expect(await findPhotos()).toEqual([])
  })

  test('removes what it wrote for a photo that is gone by the end', async () => {
    const fileId = await uploadFile()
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
    expect(await countSizeObjects(photoId)).toBe(0)
  })

  test('tries again when the storage fails', async () => {
    jest.spyOn(storage, 'write').mockRejectedValue(new Error('No storage'))

    await update([{ fileId: await uploadFile(), alt: 'Waits' }])
    await waitForJob(database, JOB, 'retry')

    expect(await findPhotos()).toMatchObject([{ state: 'PENDING', sizes: [] }])

    const { rows } = await database.db.$client.query(
      'select retry_limit as "limit" from pgboss.job where name = $1',
      [JOB],
    )

    expect(rows).toEqual([{ limit: 20 }])
  })

  test('takes each file once when two edits send it at the same moment', async () => {
    const fileId = await uploadFile()
    const photos = [{ fileId, alt: 'Once' }]

    const answers = await Promise.all([update(photos), update(photos)])

    expect(answers).toMatchObject([
      { data: { updateProduct: { photos } } },
      { data: { updateProduct: { photos } } },
    ])
    expect(await countJobs()).toBe(1)

    await waitForAllJobs(database, JOB)
  })

  test('changes nothing when a file cannot be taken', async () => {
    const taken = await uploadFile()
    const free = await uploadFile()
    const other = await createProduct(app, cookie, categoryId, {
      slug: 'other',
    })

    await update([{ fileId: taken, alt: 'Taken' }], other)

    for (const fileId of [taken, UNKNOWN_ID]) {
      const answer = await update([
        { fileId: free, alt: 'Free' },
        { fileId, alt: 'Not free' },
      ])

      expect(answer).toMatchObject(refusal({ code: 'NOT_FOUND' }))
    }

    expect(await findPhotos()).toEqual([])
    expect(await findFileStates()).toEqual({ [taken]: 'USED', [free]: 'READY' })
    expect(await countJobs()).toBe(1)

    await waitForAllJobs(database, JOB)
  })

  const photo = { fileId: UNKNOWN_ID, alt: 'A shoe' }

  test.each([
    ['no list', null, 'photos'],
    ['one file twice', [photo, photo], 'photos'],
    [
      'too many photos',
      Array.from({ length: PRODUCT_PHOTOS_MAX + 1 }, (_, index) => ({
        ...photo,
        fileId: UNKNOWN_ID.replace(/0$/, index.toString(16)),
      })),
      'photos',
    ],
    ['an empty description', [{ ...photo, alt: ' ' }], 'photos.0.alt'],
    [
      'a long description',
      [{ ...photo, alt: 'a'.repeat(201) }],
      'photos.0.alt',
    ],
    ['a wrong id', [{ ...photo, fileId: 'a-file' }], 'photos.0.fileId'],
  ])('refuses %s', async (_, photos, field) => {
    expect(await update(photos)).toMatchObject({
      data: null,
      errors: [
        {
          extensions: {
            code: 'VALIDATION_FAILED',
            fields: { [field]: expect.any(String) },
          },
        },
      ],
    })
  })
})
