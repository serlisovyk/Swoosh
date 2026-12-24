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
import { StorageService } from '@/common/storage'
import {
  DOWNLOAD_LINK_LIFETIME_SECONDS,
  UPLOAD_LINK_LIFETIME_SECONDS,
} from '@/common/storage/storage.constants'
import { createTestApp } from '@tests/support/utils/app.utils'
import { putFile } from '@tests/support/utils/storage.utils'

const TYPE = 'image/png'

const REAL_TIMERS = [
  'nextTick',
  'setImmediate',
  'clearImmediate',
  'setInterval',
  'clearInterval',
  'setTimeout',
  'clearTimeout',
] as const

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

    jest.useFakeTimers({ now: past, doNotFake: [...REAL_TIMERS] })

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

  test.each([
    ['unsigned', (url: string) => url.split('?')[0] ?? ''],
    ['signed for another object', (url: string) => url.replace('?', 'x?')],
  ])('keeps a private file from a link that is %s', async (_, spoil) => {
    const key = `files/${randomUUID()}`

    await storage.write(key, BYTES, TYPE, true)

    const url = await storage.createDownloadUrl(key)

    expect((await fetch(spoil(url))).status).toBe(403)
  })

  test('signs a link that reads a private file', async () => {
    const key = `files/${randomUUID()}`

    await storage.write(key, BYTES, TYPE, true)

    const url = await storage.createDownloadUrl(key)
    const response = await fetch(url)

    expect(new Uint8Array(await response.arrayBuffer())).toEqual(BYTES)
    expect(new URL(url).pathname).toBe(`/swoosh-private-test/${key}`)
    expect(await storage.readStart(key, 1)).toBeUndefined()
  })

  test('signs a link to a private file that stops working', async () => {
    const key = `files/${randomUUID()}`

    await storage.write(key, BYTES, TYPE, true)

    const past = Date.now() - (DOWNLOAD_LINK_LIFETIME_SECONDS + 60) * 1000

    jest.useFakeTimers({ now: past, doNotFake: [...REAL_TIMERS] })

    const url = await storage.createDownloadUrl(key)

    jest.useRealTimers()

    expect((await fetch(url)).status).toBe(403)
  })

  test('takes a private upload, copies and removes it', async () => {
    const id = randomUUID()
    const url = await storage.createUploadUrl(
      `uploads/${id}`,
      TYPE,
      BYTES.length,
      true,
    )

    expect(await putFile(url, BYTES, TYPE)).toBe(200)

    const stored = await storage.readStart(`uploads/${id}`, 1, true)

    const isCopied = await storage.copy(
      `uploads/${id}`,
      `files/${id}`,
      TYPE,
      stored?.etag ?? '',
      true,
    )

    expect(isCopied).toBe(true)
    expect(await storage.read(`files/${id}`, true)).toEqual(Buffer.from(BYTES))

    await storage.remove(`files/${id}`, true)

    expect(await storage.readStart(`files/${id}`, 1, true)).toBeUndefined()
  })
})
