import type { INestApplication } from '@nestjs/common'
import {
  afterAll,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { DatabaseService } from '@/common/database'
import { JobsService } from '@/common/jobs'
import { resetDatabase } from '@tests/support/utils/database.utils'
import { createJobsApp, waitForJob } from '@tests/support/utils/jobs.utils'

const JOB_TIMEOUT_MS = 20000

const JOB = 'remove-expired-sessions'

jest.setTimeout(JOB_TIMEOUT_MS)

describe('expired sessions', () => {
  let app: INestApplication
  let database: DatabaseService

  beforeAll(async () => {
    const emptyApp = await createJobsApp()

    await resetDatabase(emptyApp.get(DatabaseService))

    await emptyApp.close()

    app = await createJobsApp()
    database = app.get(DatabaseService)
  })

  afterAll(async () => {
    await app.close()
  })

  test('are removed once a day', async () => {
    const { rows } = await database.db.$client.query(
      'select cron from pgboss.schedule where name = $1',
      [JOB],
    )

    expect(rows).toEqual([{ cron: '0 3 * * *' }])
  })

  test('are removed, and the live ones stay', async () => {
    await database.db.$client.query(`
      with buyer as (
        insert into users (email, password_hash, role)
        values ('buyer@example.com', 'hash', 'USER')
        returning id
      )
      insert into sessions (token_hash, user_id, expires_at)
      select token_hash, buyer.id, now() + lifetime::interval
      from buyer, (values ('expired', '-1 second'), ('live', '1 hour'))
        as session (token_hash, lifetime)
    `)

    await app.get(JobsService).add(JOB, {})

    await waitForJob(database, JOB, 'completed')

    const { rows } = await database.db.$client.query(
      'select token_hash as "tokenHash" from sessions',
    )

    expect(rows).toEqual([{ tokenHash: 'live' }])
  })
})
