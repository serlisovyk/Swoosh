import { randomUUID } from 'node:crypto'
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
import { createApp } from '@/app.factory'
import { DatabaseService } from '@/common/database'
import { JobsService } from '@/common/jobs'
import { StorageService } from '@/common/storage'
import {
  PHOTO_STATE,
  PhotosService,
  type StoredPhotoSize,
} from '@/modules/platform/photos'
import type { StoredPhoto } from '@/modules/platform/photos/photos.types'
import { UploadsService } from '@/modules/platform/uploads'
import { registerCustomer } from '@tests/support/utils/account.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'
import { createCameraPicture } from '@tests/support/utils/image.utils'
import { waitForAllJobs } from '@tests/support/utils/jobs.utils'
import { countSizeObjects } from '@tests/support/utils/photos.utils'
import { PNG_FILE } from '@tests/support/utils/sample-files.constants'
import { putFile } from '@tests/support/utils/storage.utils'

const JOB = 'sync-test-photo-sizes'

const JOB_TIMEOUT_MS = 30_000

jest.setTimeout(JOB_TIMEOUT_MS)

describe('private photos', () => {
  const photos = new Map<string, StoredPhoto>()
  const madeSizes = new Map<string, StoredPhotoSize[]>()
  let app: INestApplication
  let database: DatabaseService
  let storage: StorageService
  let uploads: UploadsService
  let service: PhotosService
  let ownerId: string
  let isGone: (id: string) => boolean

  beforeAll(async () => {
    app = await createApp({ logger: false })
    database = app.get(DatabaseService)
    storage = app.get(StorageService)
    uploads = app.get(UploadsService)
    service = app.get(PhotosService)

    service.registerSizesJob(
      JOB,
      {
        findById: async (id) => photos.get(id),
        markReady: async (id, sizes) => {
          const photo = photos.get(id)

          if (!photo || isGone(id)) return false

          photos.set(id, { ...photo, state: PHOTO_STATE.READY })
          madeSizes.set(id, sizes)

          return true
        },
        markFailed: async (id) => {
          const photo = photos.get(id)

          if (photo) photos.set(id, { ...photo, state: PHOTO_STATE.FAILED })
        },
      },
      true,
    )

    await resetDatabase(database)

    await app.listen(0, '127.0.0.1')

    acceptCaptcha()

    await registerCustomer(app, 'owner@example.com', 'secret123')

    jest.restoreAllMocks()

    const { rows } = await database.db.$client.query<{ id: string }>(
      'select id from users',
    )

    ownerId = rows[0]?.id ?? ''
  })

  beforeEach(() => {
    photos.clear()
    madeSizes.clear()

    isGone = () => false
  })

  afterAll(async () => {
    await app.close()
  })

  async function send(bytes: Uint8Array<ArrayBuffer>): Promise<string> {
    const input = { contentType: 'image/png', size: bytes.length }
    const { id, url } = await uploads.createUpload(input, ownerId)

    await putFile(url, bytes, 'image/png')
    await uploads.finishPrivateUpload(id, ownerId)

    return id
  }

  async function sendPicture(): Promise<string> {
    const picture = await createCameraPicture(800, 400)
    const input = { contentType: 'image/jpeg', size: picture.length }
    const { id, url } = await uploads.createUpload(input, ownerId)

    await putFile(url, Uint8Array.from(picture), 'image/jpeg')
    await uploads.finishPrivateUpload(id, ownerId)

    return id
  }

  async function attach(fileId: string): Promise<string> {
    const [listed] = await database.db.transaction((transaction) =>
      service.exchangeFiles(JOB, [], [{ fileId }], transaction, ownerId),
    )

    const id = listed?.id ?? randomUUID()

    photos.set(id, { id, fileId, state: PHOTO_STATE.PENDING })

    return id
  }

  async function findContentKey(fileId: string): Promise<string> {
    const { rows } = await database.db.$client.query<{ key: string }>(
      'select key from files where id = $1',
      [fileId],
    )

    return `files/${rows[0]?.key}`
  }

  async function hasOriginal(fileId: string): Promise<boolean> {
    const key = await findContentKey(fileId)

    const objects = await Promise.all([
      storage.readStart(key, 1),
      storage.readStart(key, 1, true),
    ])

    return objects.some(Boolean)
  }

  function work(id: string): Promise<void> {
    return app
      .get(JobsService)
      .add(JOB, { photoId: id })
      .then(() => waitForAllJobs(database, JOB))
  }

  test('makes private sizes without the data of the shot and removes the original', async () => {
    const fileId = await sendPicture()
    const id = await attach(fileId)

    await waitForAllJobs(database, JOB)

    const sizes = await service.toPrivateSizes(id, madeSizes.get(id) ?? [])
    const answers = await Promise.all(sizes.map(({ url }) => fetch(url)))
    const made = await Promise.all(
      answers.map(async (answer) =>
        sharp(await answer.arrayBuffer()).metadata(),
      ),
    )

    expect(made.map(({ format }) => format)).toEqual(['webp', 'webp', 'webp'])
    expect(
      made.flatMap(({ exif, xmp, orientation }) => [exif, xmp, orientation]),
    ).toEqual(Array.from({ length: 9 }))
    expect(await countSizeObjects(app, id)).toBe(0)
    expect(await hasOriginal(fileId)).toBe(false)
  })

  test('removes the original of a broken picture', async () => {
    const fileId = await send(PNG_FILE)
    const id = await attach(fileId)

    await waitForAllJobs(database, JOB)

    expect(photos.get(id)?.state).toBe('FAILED')
    expect(await hasOriginal(fileId)).toBe(false)
  })

  test('removes the original that an interrupted job left, when it repeats', async () => {
    const fileId = await sendPicture()
    const id = await attach(fileId)

    await waitForAllJobs(database, JOB)
    await storage.write(await findContentKey(fileId), PNG_FILE, 'x/y', true)
    await work(id)

    expect(photos.get(id)?.state).toBe('READY')
    expect(await hasOriginal(fileId)).toBe(false)
  })

  test('removes the sizes of a photo that was removed while they were made', async () => {
    let madeId = ''

    isGone = (id) => {
      madeId = id

      return true
    }

    await attach(await sendPicture())
    await waitForAllJobs(database, JOB)

    const [size] = await service.toPrivateSizes(madeId, [
      { targetWidth: 360, width: 360, height: 720 },
    ])
    const answer = await fetch(size?.url ?? '')

    expect(answer.status).toBe(404)
  })

  test('removes the sizes of a removed photo and never gives its file again', async () => {
    const fileId = await sendPicture()
    const id = await attach(fileId)

    await waitForAllJobs(database, JOB)

    await database.db.transaction((transaction) =>
      service.exchangeFiles(JOB, [{ id, fileId }], [], transaction, ownerId),
    )

    photos.delete(id)

    await waitForAllJobs(database, JOB)

    const [size] = await service.toPrivateSizes(id, madeSizes.get(id) ?? [])
    const answer = await fetch(size?.url ?? '')

    expect(answer.status).toBe(404)
    await expect(attach(fileId)).rejects.toThrow('File not found')
  })
})
