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
import { DatabaseService } from '@/common/database'
import { JobsService } from '@/common/jobs'
import { StorageService } from '@/common/storage'
import { UploadsService } from '@/modules/platform/uploads'
import { createTestApp } from '@tests/support/utils/app.utils'
import {
  resetDatabase,
  waitForLockWaits,
} from '@tests/support/utils/database.utils'
import { waitForJob } from '@tests/support/utils/jobs.utils'
import { PNG_FILE } from '@tests/support/utils/sample-files.constants'
import { putFile } from '@tests/support/utils/storage.utils'

const JOB_TIMEOUT_MS = 20000

const JOB = 'remove-abandoned-files'

interface StoredFile {
  id: string
  key: string
}

jest.setTimeout(JOB_TIMEOUT_MS)

describe('abandoned files', () => {
  let app: INestApplication
  let database: DatabaseService
  let storage: StorageService
  let uploads: UploadsService

  beforeAll(async () => {
    const emptyApp = await createTestApp()

    await resetDatabase(emptyApp.get(DatabaseService))

    await emptyApp.close()

    app = await createTestApp()
    database = app.get(DatabaseService)
    storage = app.get(StorageService)
    uploads = app.get(UploadsService)
  })

  beforeEach(async () => {
    await database.db.$client.query('delete from files')
  })

  afterAll(async () => {
    await app.close()
  })

  async function putObject(key: string): Promise<void> {
    const url = await storage.createUploadUrl(key, 'image/png', PNG_FILE.length)

    await putFile(url, PNG_FILE, 'image/png')
  }

  async function addFile(state: string, age: string): Promise<string> {
    const key = randomUUID()

    await putObject(`uploads/${key}`)
    await putObject(`files/${key}`)

    const { rows } = await database.db.$client.query<{ id: string }>(
      `insert into files (key, content_type, size, state, created_at)
       values ($1, 'image/png', $2, $3, now() - $4::interval) returning id`,
      [key, PNG_FILE.length, state, age],
    )

    return rows[0]?.id ?? ''
  }

  async function findFiles(): Promise<StoredFile[]> {
    const { rows } = await database.db.$client.query<StoredFile>(
      'select id, key from files',
    )

    return rows
  }

  async function countObjects({ key }: StoredFile): Promise<number> {
    const objects = await Promise.all([
      storage.readStart(`uploads/${key}`, 1),
      storage.readStart(`files/${key}`, 1),
    ])

    return objects.filter(Boolean).length
  }

  function take(id: string): Promise<void> {
    return database.db.transaction((transaction) =>
      uploads.markUsed([id], transaction),
    )
  }

  test('are removed once a day', async () => {
    const { rows } = await database.db.$client.query(
      'select cron from pgboss.schedule where name = $1',
      [JOB],
    )

    expect(rows).toEqual([{ cron: '0 3 * * *' }])
  })

  test('are removed with their objects, and the rest stays', async () => {
    await addFile('PENDING', '25 hours')
    await addFile('READY', '25 hours')

    const used = await addFile('USED', '25 hours')
    const pending = await addFile('PENDING', '23 hours')
    const ready = await addFile('READY', '23 hours')
    const added = await findFiles()

    await app.get(JobsService).add(JOB, {})

    await waitForJob(database, JOB, 'completed')

    const kept = await findFiles()
    const counts = await Promise.all(added.map(countObjects))

    expect(kept.map(({ id }) => id).toSorted()).toEqual(
      [used, pending, ready].toSorted(),
    )
    expect(added.filter((_, index) => counts[index] === 2)).toEqual(kept)
    expect(counts.filter((count) => count === 0)).toHaveLength(2)
  })

  test('do not include a file that is taken at the same moment', async () => {
    const id = await addFile('READY', '25 hours')
    const [file] = await findFiles()
    let removal: Promise<void> | undefined

    await database.db.transaction(async (transaction) => {
      await uploads.markUsed([id], transaction)

      removal = uploads.removeAbandoned()

      await waitForLockWaits(database.db, 1)
    })

    await removal

    expect(await findFiles()).toEqual([file])
    expect(await Promise.all((await findFiles()).map(countObjects))).toEqual([
      2,
    ])
  })

  test('are removed even if one of them cannot be', async () => {
    await addFile('PENDING', '25 hours')

    const stuck = await addFile('READY', '25 hours')

    await addFile('PENDING', '25 hours')

    const added = await findFiles()
    const stuckFile = added.find(({ id }) => id === stuck)
    const remove = storage.remove.bind(storage)

    jest.spyOn(storage, 'remove').mockImplementation(async (key) => {
      if (key.endsWith(stuckFile?.key ?? '')) throw new Error('No removal')

      return remove(key)
    })

    await expect(uploads.removeAbandoned()).rejects.toThrow(
      'Some abandoned files were not removed',
    )
    expect(await findFiles()).toEqual([stuckFile])
    expect(await Promise.all(added.map(countObjects))).toEqual(
      added.map(({ id }) => (id === stuck ? 2 : 0)),
    )
    await expect(take(stuck)).rejects.toThrow('File not found')

    jest.restoreAllMocks()

    await uploads.removeAbandoned()

    expect(await findFiles()).toEqual([])
  })
})
