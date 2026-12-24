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
import { IMAGE_MAX_BYTES } from '@swoosh/shared'
import { DatabaseService } from '@/common/database'
import { StorageService } from '@/common/storage'
import { UploadsService } from '@/modules/platform/uploads'
import type { Upload } from '@/modules/platform/uploads/uploads.types'
import { askAs, registerCustomer } from '@tests/support/utils/account.utils'
import { createTestApp, postQuery } from '@tests/support/utils/app.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'
import {
  HTML_FILE,
  JPEG_FILE,
  PNG_FILE,
  WEBP_FILE,
} from '@tests/support/utils/sample-files.constants'
import { putFile } from '@tests/support/utils/storage.utils'

const CREATE = `mutation ($input: UploadInput!) {
  createUpload(input: $input) { id url }
}`

const FINISH = `mutation ($id: ID!) {
  finishUpload(id: $id) { id url }
}`

const UNKNOWN_ID = '00000000-0000-4000-8000-000000000000'

interface CreateUploadAnswer {
  data: { createUpload: Upload }
}

function isCreateUploadAnswer(value: unknown): value is CreateUploadAnswer {
  return typeof value === 'object' && value !== null && 'data' in value
}

function refusal(extensions: object): object {
  return { data: null, errors: [{ extensions }] }
}

function invalid(field: string): object {
  return refusal({
    code: 'VALIDATION_FAILED',
    fields: { [field]: 'INVALID' },
  })
}

describe('uploads', () => {
  let app: INestApplication
  let database: DatabaseService
  let cookie: string

  beforeAll(async () => {
    app = await createTestApp()
    database = app.get(DatabaseService)

    await resetDatabase(database)

    acceptCaptcha()

    cookie = await registerCustomer(app, 'admin@example.com', 'secret123')

    jest.restoreAllMocks()
  })

  beforeEach(async () => {
    await database.db.$client.query('delete from files')
    await changeRole('ADMIN')
  })

  afterAll(async () => {
    await app.close()
  })

  async function changeRole(role: string): Promise<void> {
    await database.db.$client.query('update users set role = $1', [role])
  }

  async function createUpload(
    contentType: string,
    size: number,
  ): Promise<Upload> {
    const answer = await askAs(app, cookie, CREATE, {
      input: { contentType, size },
    })

    if (!isCreateUploadAnswer(answer))
      throw new Error('No upload in the answer')

    return answer.data.createUpload
  }

  function finish(id: string): Promise<unknown> {
    return askAs(app, cookie, FINISH, { id })
  }

  async function findKey(): Promise<string> {
    const { rows } = await database.db.$client.query<{ key: string }>(
      'select key from files',
    )

    return rows[0]?.key ?? ''
  }

  function findUpload(key: string): Promise<object | undefined> {
    return app.get(StorageService).readStart(`uploads/${key}`, 1)
  }

  function findPublic(key: string): Promise<Response> {
    return fetch(app.get(StorageService).toPublicUrl(`files/${key}`))
  }

  async function countFiles(): Promise<number | null> {
    const { rowCount } = await database.db.$client.query('select from files')

    return rowCount
  }

  test.each([
    ['image/jpeg', JPEG_FILE],
    ['image/png', PNG_FILE],
    ['image/webp', WEBP_FILE],
  ])('stores an %s file that anyone can read', async (type, bytes) => {
    const { id, url } = await createUpload(type, bytes.length)

    expect(await putFile(url, bytes, type)).toBe(200)

    const answer = await finish(id)

    expect(answer).toEqual({
      data: { finishUpload: { id, url: expect.stringContaining('/files/') } },
    })

    const key = await findKey()

    const response = await findPublic(key)

    expect(response.headers.get('content-type')).toBe(type)
    expect(new Uint8Array(await response.arrayBuffer())).toEqual(bytes)
    expect(await findUpload(key)).toBeUndefined()
  })

  test('keeps the checked file when the link is used again', async () => {
    const { id, url } = await createUpload('image/png', PNG_FILE.length)
    const page = HTML_FILE.subarray(0, PNG_FILE.length)

    await putFile(url, PNG_FILE, 'image/png')

    const first = await finish(id)

    expect(await putFile(url, page, 'image/png')).toBe(200)
    expect(await finish(id)).toEqual(first)

    const response = await findPublic(await findKey())

    expect(new Uint8Array(await response.arrayBuffer())).toEqual(PNG_FILE)
  })

  test('answers two calls that finish at once alike', async () => {
    const { id, url } = await createUpload('image/png', PNG_FILE.length)

    await putFile(url, PNG_FILE, 'image/png')

    const [first, second] = await Promise.all([finish(id), finish(id)])

    expect(first).toEqual(second)
    expect(first).toHaveProperty('data.finishUpload.url')
  })

  test('answers a call that another one overtook before it read the file', async () => {
    const { id, url } = await createUpload('image/png', PNG_FILE.length)
    const storage = app.get(StorageService)
    const readStart = storage.readStart.bind(storage)
    let first: unknown

    await putFile(url, PNG_FILE, 'image/png')

    jest.spyOn(storage, 'readStart').mockImplementationOnce(async (...args) => {
      first = await finish(id)

      return readStart(...args)
    })

    expect(await finish(id)).toEqual(first)
    expect(first).toHaveProperty('data.finishUpload.url')

    jest.restoreAllMocks()
  })

  test('answers a call that another one overtook before it copied the file', async () => {
    const { id, url } = await createUpload('image/png', PNG_FILE.length)
    const storage = app.get(StorageService)
    const copy = storage.copy.bind(storage)
    let first: unknown

    await putFile(url, PNG_FILE, 'image/png')

    jest.spyOn(storage, 'copy').mockImplementationOnce(async (...args) => {
      first = await finish(id)

      return copy(...args)
    })

    expect(await finish(id)).toEqual(first)
    expect(first).toHaveProperty('data.finishUpload.url')

    jest.restoreAllMocks()
  })

  test('does not finish an upload whose removal began meanwhile', async () => {
    const { id, url } = await createUpload('image/png', PNG_FILE.length)
    const storage = app.get(StorageService)
    const copy = storage.copy.bind(storage)

    await putFile(url, PNG_FILE, 'image/png')

    jest.spyOn(storage, 'copy').mockImplementationOnce(async (...args) => {
      const isCopied = await copy(...args)

      await database.db.$client.query("update files set state = 'REMOVING'")

      return isCopied
    })

    expect(await finish(id)).toMatchObject(refusal({ code: 'NOT_FOUND' }))

    jest.restoreAllMocks()
  })

  test('does not publish a file that changed during its check', async () => {
    const { id, url } = await createUpload('image/png', PNG_FILE.length)
    const storage = app.get(StorageService)
    const copy = storage.copy.bind(storage)
    const other = Uint8Array.from(PNG_FILE).fill(0, 8)

    await putFile(url, PNG_FILE, 'image/png')

    jest.spyOn(storage, 'copy').mockImplementationOnce(async (...args) => {
      await putFile(url, other, 'image/png')

      return copy(...args)
    })

    expect(await finish(id)).toMatchObject(refusal({ code: 'CONFLICT' }))
    expect((await findPublic(await findKey())).ok).toBe(false)
    expect(await finish(id)).toHaveProperty('data.finishUpload.url')

    jest.restoreAllMocks()
  })

  test.each([
    ['a page named as a picture', 'image/png', HTML_FILE],
    ['a picture of another type', 'image/png', JPEG_FILE],
  ])('refuses %s and does not publish it', async (_, type, bytes) => {
    const { id, url } = await createUpload(type, bytes.length)

    await putFile(url, bytes, type)

    expect(await finish(id)).toMatchObject(invalid('contentType'))

    const key = await findKey()

    expect((await findPublic(key)).ok).toBe(false)
    expect(await findUpload(key)).toBeDefined()
    expect(await countFiles()).toBe(1)
  })

  test('takes the right file by the same link after a wrong one', async () => {
    const { id, url } = await createUpload('image/png', PNG_FILE.length)

    await putFile(url, HTML_FILE.subarray(0, PNG_FILE.length), 'image/png')

    expect(await finish(id)).toMatchObject(invalid('contentType'))

    await putFile(url, PNG_FILE, 'image/png')

    expect(await finish(id)).toHaveProperty('data.finishUpload.url')
  })

  test('refuses a file of another size, whatever the link allowed', async () => {
    const { id, url } = await createUpload('image/png', PNG_FILE.length)

    await putFile(url, PNG_FILE, 'image/png')
    await database.db.$client.query('update files set size = size - 1')

    expect(await finish(id)).toMatchObject(invalid('size'))
    expect((await findPublic(await findKey())).ok).toBe(false)
  })

  test('says that nothing was uploaded', async () => {
    const { id } = await createUpload('image/png', PNG_FILE.length)

    expect(await finish(id)).toMatchObject(refusal({ code: 'NOT_FOUND' }))
    expect(await countFiles()).toBe(1)
  })

  test('says that there is no upload with an id', async () => {
    expect(await finish(UNKNOWN_ID)).toMatchObject(
      refusal({ code: 'NOT_FOUND' }),
    )
    expect(await finish('picture')).toMatchObject(
      refusal({ code: 'BAD_REQUEST' }),
    )
  })

  function take(id: string): Promise<void> {
    return database.db.transaction((transaction) =>
      app.get(UploadsService).markUsed([id], transaction),
    )
  }

  async function uploadReady(): Promise<string> {
    const { id, url } = await createUpload('image/png', PNG_FILE.length)

    await putFile(url, PNG_FILE, 'image/png')
    await finish(id)

    return id
  }

  async function findState(): Promise<unknown> {
    const { rows } = await database.db.$client.query('select state from files')

    return rows
  }

  test('lets a feature take a checked file once', async () => {
    const id = await uploadReady()

    await take(id)

    expect(await findState()).toEqual([{ state: 'USED' }])
    await expect(take(id)).rejects.toThrow('File not found')
    expect(await finish(id)).toHaveProperty('data.finishUpload.id', id)
  })

  test('takes none of the files when one of them cannot be taken', async () => {
    const ready = await uploadReady()
    const { id: pending } = await createUpload('image/png', PNG_FILE.length)

    const taking = database.db.transaction((transaction) =>
      app.get(UploadsService).markUsed([ready, pending], transaction),
    )

    await expect(taking).rejects.toThrow('File not found')
    expect(await findState()).not.toContainEqual({ state: 'USED' })
  })

  test('takes a file only with the rest of the transaction', async () => {
    const id = await uploadReady()

    const save = database.db.transaction(async (transaction) => {
      await app.get(UploadsService).markUsed([id], transaction)

      throw new Error('The record was not saved')
    })

    await expect(save).rejects.toThrow('The record was not saved')
    expect(await findState()).toEqual([{ state: 'READY' }])
  })

  function release(id: string): Promise<void> {
    return database.db.transaction((transaction) =>
      app.get(UploadsService).markUnused([id], transaction),
    )
  }

  test('does not let a feature take a file that is not checked', async () => {
    const { id } = await createUpload('image/png', PNG_FILE.length)

    await expect(take(id)).rejects.toThrow('File not found')
    await expect(take(UNKNOWN_ID)).rejects.toThrow('File not found')
    expect(await findState()).toEqual([{ state: 'PENDING' }])
  })

  test('gives a used file back, so that it goes with the unused ones', async () => {
    const id = await uploadReady()

    await take(id)
    await release(id)

    expect(await findState()).toEqual([{ state: 'READY' }])
  })

  test('gives a file back only with the rest of the transaction', async () => {
    const id = await uploadReady()

    await take(id)

    const removal = database.db.transaction(async (transaction) => {
      await app.get(UploadsService).markUnused([id], transaction)

      throw new Error('The record was not removed')
    })

    await expect(removal).rejects.toThrow('The record was not removed')
    expect(await findState()).toEqual([{ state: 'USED' }])
  })

  test('does not give back a file that is not used', async () => {
    const { id } = await createUpload('image/png', PNG_FILE.length)

    await release(id)

    expect(await findState()).toEqual([{ state: 'PENDING' }])
  })

  test('reads the content of a checked file', async () => {
    const id = await uploadReady()

    const content = await app.get(UploadsService).readContent(id)

    expect(Buffer.from(content)).toEqual(PNG_FILE)
  })

  test.each([
    ['SVG', { contentType: 'image/svg+xml', size: 1 }, 'contentType'],
    ['a page', { contentType: 'text/html', size: 1 }, 'contentType'],
    ['an empty file', { contentType: 'image/png', size: 0 }, 'size'],
    [
      'a large file',
      { contentType: 'image/png', size: IMAGE_MAX_BYTES + 1 },
      'size',
    ],
  ])('gives no link for %s', async (_, input, field) => {
    expect(await askAs(app, cookie, CREATE, { input })).toMatchObject(
      invalid(field),
    )
    expect(await countFiles()).toBe(0)
  })

  test.each([
    ['a guest', '', 'UNAUTHORIZED'],
    ['a user', 'USER', 'FORBIDDEN'],
    ['a manager', 'MANAGER', 'FORBIDDEN'],
  ])('does not let %s upload', async (_, role, code) => {
    if (role) await changeRole(role)

    const headers = role ? { cookie } : undefined

    for (const [mutation, variables] of [
      [CREATE, { input: { contentType: 'image/png', size: 1 } }],
      [FINISH, { id: UNKNOWN_ID }],
    ] as const) {
      const response = await postQuery(app, mutation, variables, headers)

      expect(await response.json()).toMatchObject(refusal({ code }))
    }

    expect(await countFiles()).toBe(0)
  })
})
