import { randomUUID } from 'node:crypto'
import type { INestApplication } from '@nestjs/common'
import {
  afterAll,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { createTestApp } from '@/tests/utils/app.utils'
import { putFile } from '@/tests/utils/storage.utils'
import { UPLOAD_LINK_LIFETIME_SECONDS } from '../storage.constants'
import { StorageService } from '..'

const TYPE = 'image/png'

const BYTES = new TextEncoder().encode('bytes')

describe('StorageService', () => {
  let app: INestApplication
  let storage: StorageService

  beforeAll(async () => {
    app = await createTestApp()
    storage = app.get(StorageService)
  })

  afterAll(async () => {
    await app.close()
  })

  test.each([
    ['another length', new TextEncoder().encode('bytes!'), TYPE],
    ['another type', BYTES, 'text/html'],
  ])('signs a link that refuses %s', async (_, body, contentType) => {
    const url = await storage.createUploadUrl(
      `uploads/${randomUUID()}`,
      TYPE,
      BYTES.length,
    )

    expect(await putFile(url, body, contentType)).toBe(403)
  })

  test('signs a link that stops working', async () => {
    const past = Date.now() - (UPLOAD_LINK_LIFETIME_SECONDS + 60) * 1000

    jest.useFakeTimers({
      now: past,
      doNotFake: [
        'nextTick',
        'setImmediate',
        'clearImmediate',
        'setInterval',
        'clearInterval',
        'setTimeout',
        'clearTimeout',
      ],
    })

    const url = await storage.createUploadUrl(
      `uploads/${randomUUID()}`,
      TYPE,
      BYTES.length,
    )

    jest.useRealTimers()

    expect(await putFile(url, BYTES, TYPE)).toBe(403)
  })

  async function upload(bytes = BYTES): Promise<string> {
    const key = `uploads/${randomUUID()}`

    const url = await storage.createUploadUrl(key, TYPE, bytes.length)

    await putFile(url, bytes, TYPE)

    return key
  }

  async function findEtag(key: string): Promise<string> {
    const start = await storage.readStart(key, 1)

    return start?.etag ?? ''
  }

  test.each([
    ['files', 200],
    ['uploads', 403],
  ])('lets anyone read under %s/ with %i', async (prefix, status) => {
    const uploaded = await upload()
    const key = `${prefix}/${randomUUID()}`

    await storage.copy(uploaded, key, TYPE, await findEtag(uploaded))

    const response = await fetch(storage.toPublicUrl(key))

    expect(response.status).toBe(status)

    await storage.remove(uploaded)
    await storage.remove(key)
  })

  test('copies under the type that it is told', async () => {
    const uploaded = await upload()
    const key = `files/${randomUUID()}`

    await storage.copy(uploaded, key, 'image/webp', await findEtag(uploaded))

    const response = await fetch(storage.toPublicUrl(key))

    expect(response.headers.get('content-type')).toBe('image/webp')

    await storage.remove(uploaded)
    await storage.remove(key)
  })

  test('does not copy a file that was sent again after it was read', async () => {
    const uploaded = await upload()
    const etag = await findEtag(uploaded)
    const key = `files/${randomUUID()}`

    const url = await storage.createUploadUrl(uploaded, TYPE, BYTES.length)

    await putFile(url, new TextEncoder().encode('other'), TYPE)

    expect(await storage.copy(uploaded, key, TYPE, etag)).toBe(false)
    expect(await storage.readStart(key, 1)).toBeUndefined()

    await storage.remove(uploaded)
  })

  test('says that there is nothing to copy', async () => {
    const isCopied = await storage.copy(
      `uploads/${randomUUID()}`,
      `files/${randomUUID()}`,
      TYPE,
      'an-etag',
    )

    expect(isCopied).toBe(false)
  })

  test('writes an object that it reads back whole', async () => {
    const key = `files/${randomUUID()}`

    await storage.write(key, BYTES, 'image/webp')

    const response = await fetch(storage.toPublicUrl(key))

    expect(response.headers.get('content-type')).toBe('image/webp')
    expect(await storage.read(key)).toEqual(BYTES)

    await storage.remove(key)
  })

  test('does not read an object that is not there', async () => {
    const reading = storage.read(`files/${randomUUID()}`)

    await expect(reading).rejects.toThrow('does not exist')
  })

  test('reads the first bytes and the size of the whole file', async () => {
    const key = await upload()

    expect(await storage.readStart(key, 2)).toEqual({
      bytes: BYTES.subarray(0, 2),
      size: BYTES.length,
      etag: expect.any(String),
    })

    await storage.remove(key)
  })
})
