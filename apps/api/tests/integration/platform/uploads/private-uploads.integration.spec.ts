import type { INestApplication } from '@nestjs/common'
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  test,
} from '@jest/globals'
import { DatabaseService } from '@/common/database'
import { StorageService } from '@/common/storage'
import { UploadsService } from '@/modules/platform/uploads'
import { registerCustomer } from '@tests/support/utils/account.utils'
import { createTestApp } from '@tests/support/utils/app.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'
import { PNG_FILE } from '@tests/support/utils/sample-files.constants'
import { putFile } from '@tests/support/utils/storage.utils'

const INPUT = { contentType: 'image/png', size: PNG_FILE.length }

describe('private uploads', () => {
  let app: INestApplication
  let database: DatabaseService
  let storage: StorageService
  let uploads: UploadsService
  let ownerId: string
  let otherId: string

  beforeAll(async () => {
    app = await createTestApp()
    database = app.get(DatabaseService)
    storage = app.get(StorageService)
    uploads = app.get(UploadsService)

    await resetDatabase(database)

    acceptCaptcha()

    ownerId = await register('owner@example.com')
    otherId = await register('other@example.com')
  })

  beforeEach(async () => {
    await database.db.$client.query('delete from files')
  })

  afterAll(async () => {
    await app.close()
  })

  async function register(email: string): Promise<string> {
    await registerCustomer(app, email, 'secret123')

    const { rows } = await database.db.$client.query<{ id: string }>(
      'select id from users where email = $1',
      [email],
    )

    return rows[0]?.id ?? ''
  }

  async function send(owner = ownerId): Promise<string> {
    const { id, url } = await uploads.createUpload(INPUT, owner)

    await putFile(url, PNG_FILE, 'image/png')

    return id
  }

  async function sendChecked(): Promise<string> {
    const id = await send()

    await uploads.finishPrivateUpload(id, ownerId)

    return id
  }

  async function findKey(id: string): Promise<string> {
    const { rows } = await database.db.$client.query<{ key: string }>(
      'select key from files where id = $1',
      [id],
    )

    return rows[0]?.key ?? ''
  }

  async function findObjects(key: string): Promise<boolean[]> {
    const objects = await Promise.all(
      [`uploads/${key}`, `files/${key}`].flatMap((path) => [
        storage.readStart(path, 1),
        storage.readStart(path, 1, true),
      ]),
    )

    return objects.map(Boolean)
  }

  async function findStates(): Promise<string[]> {
    const { rows } = await database.db.$client.query<{ state: string }>(
      'select state from files',
    )

    return rows.map(({ state }) => state)
  }

  function take(id: string, owner?: string): Promise<void> {
    return database.db.transaction((transaction) =>
      uploads.markUsed([id], transaction, owner),
    )
  }

  function discard(id: string): Promise<void> {
    return database.db.transaction((transaction) =>
      uploads.discard([id], transaction),
    )
  }

  test('keeps a file of an owner out of the public bucket', async () => {
    const { id, url } = await uploads.createUpload(INPUT, ownerId)
    const key = await findKey(id)

    await putFile(url, PNG_FILE, 'image/png')

    expect(await findObjects(key)).toEqual([false, true, false, false])

    await uploads.finishPrivateUpload(id, ownerId)

    expect(await findObjects(key)).toEqual([false, false, false, true])
    expect(await uploads.readContent(id)).toEqual(Buffer.from(PNG_FILE))
  })

  test('lets only the owner finish a file', async () => {
    const id = await send()

    await expect(uploads.finishPrivateUpload(id, otherId)).rejects.toThrow(
      'File not found',
    )
    await expect(uploads.finishUpload(id)).rejects.toThrow('File not found')
    expect(await findStates()).toEqual(['PENDING'])
  })

  test('does not finish a public file as a private one', async () => {
    const { id, url } = await uploads.createUpload(INPUT)

    await putFile(url, PNG_FILE, 'image/png')

    await expect(uploads.finishPrivateUpload(id, ownerId)).rejects.toThrow(
      'File not found',
    )
  })

  test('gives a file only to its owner', async () => {
    const id = await sendChecked()

    await expect(take(id, otherId)).rejects.toThrow('File not found')
    await expect(take(id)).rejects.toThrow('File not found')

    await take(id, ownerId)

    expect(await findStates()).toEqual(['USED'])
  })

  test('gives a public file to no owner', async () => {
    const { id, url } = await uploads.createUpload(INPUT)

    await putFile(url, PNG_FILE, 'image/png')
    await uploads.finishUpload(id)

    await expect(take(id, ownerId)).rejects.toThrow('File not found')
  })

  test('takes at most 10 unused files of one owner', async () => {
    const used = await sendChecked()

    await take(used, ownerId)

    const sent = await Promise.allSettled(
      Array.from({ length: 12 }, () => uploads.createUpload(INPUT, ownerId)),
    )

    expect(sent.filter(({ status }) => status === 'fulfilled')).toHaveLength(10)
    await expect(uploads.createUpload(INPUT, ownerId)).rejects.toThrow(
      'Too many unused files',
    )
    await expect(uploads.createUpload(INPUT, otherId)).resolves.toHaveProperty(
      'url',
    )
    await expect(uploads.createUpload(INPUT)).resolves.toHaveProperty('url')
  })

  test('never gives a discarded file again', async () => {
    const id = await sendChecked()

    await take(id, ownerId)
    await discard(id)

    await expect(take(id, ownerId)).rejects.toThrow('File not found')
    expect(await findStates()).toEqual(['REMOVING'])
  })

  test('counts a discarded file until the cleanup', async () => {
    const id = await sendChecked()

    await take(id, ownerId)
    await discard(id)

    for (let count = 1; count < 10; count += 1) {
      await uploads.createUpload(INPUT, ownerId)
    }

    await expect(uploads.createUpload(INPUT, ownerId)).rejects.toThrow(
      'Too many unused files',
    )

    await uploads.removeAbandoned()

    await expect(uploads.createUpload(INPUT, ownerId)).resolves.toHaveProperty(
      'url',
    )
  })

  test('removes a discarded file and a new one stays', async () => {
    const id = await sendChecked()
    const key = await findKey(id)

    await take(id, ownerId)
    await discard(id)
    await sendChecked()
    await uploads.removeAbandoned()

    expect(await findObjects(key)).toEqual([false, false, false, false])
    expect(await findStates()).toEqual(['READY'])
  })

  test('removes the content of a file and keeps its record', async () => {
    const id = await sendChecked()

    const key = await findKey(id)

    await take(id, ownerId)
    await storage.write(`uploads/${key}`, PNG_FILE, 'image/png', true)
    await uploads.removeContent(id)
    await uploads.removeContent(id)

    expect(await findObjects(key)).not.toContain(true)
    expect(await findStates()).toEqual(['USED'])
  })
})
