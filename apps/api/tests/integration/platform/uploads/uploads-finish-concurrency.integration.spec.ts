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
import { type Upload } from '@/modules/platform/uploads'
import { askAs, registerCustomer } from '@tests/support/utils/account.utils'
import { createTestApp } from '@tests/support/utils/app.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'
import {
  HTML_FILE,
  PNG_FILE,
} from '@tests/support/utils/sample-files.constants'
import { putFile } from '@tests/support/utils/storage.utils'

const CREATE = `mutation ($input: UploadInput!) {
  createUpload(input: $input) { id url }
}`

const FINISH = `mutation ($id: ID!) {
  finishUpload(id: $id) { id url }
}`

interface CreateUploadAnswer {
  data: { createUpload: Upload }
}

function isCreateUploadAnswer(value: unknown): value is CreateUploadAnswer {
  return typeof value === 'object' && value !== null && 'data' in value
}

function refusal(extensions: object): object {
  return { data: null, errors: [{ extensions }] }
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

  function findPublic(key: string): Promise<Response> {
    return fetch(app.get(StorageService).toPublicUrl(`files/${key}`))
  }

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
})
