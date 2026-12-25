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
import { type Upload } from '@/modules/platform/uploads'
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
