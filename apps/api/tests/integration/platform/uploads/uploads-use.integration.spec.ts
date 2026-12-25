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
import { UploadsService, type Upload } from '@/modules/platform/uploads'
import { registerCustomer } from '@tests/support/utils/account.utils'
import { createTestApp } from '@tests/support/utils/app.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'
import { UNKNOWN_ID } from '@tests/support/utils/products.constants'
import { setRole } from '@tests/support/utils/products.utils'
import { PNG_FILE } from '@tests/support/utils/sample-files.constants'
import { putFile } from '@tests/support/utils/storage.utils'
import {
  createUploadAs,
  finishUploadAs,
} from '@tests/support/utils/uploads.utils'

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

  function changeRole(role: string): Promise<void> {
    return setRole(app, role)
  }

  function createUpload(contentType: string, size: number): Promise<Upload> {
    return createUploadAs(app, cookie, contentType, size)
  }

  function finish(id: string): Promise<unknown> {
    return finishUploadAs(app, cookie, id)
  }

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
})
