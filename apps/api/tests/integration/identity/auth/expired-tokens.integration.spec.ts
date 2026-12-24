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

const JOB = 'remove-expired-tokens'

jest.setTimeout(JOB_TIMEOUT_MS)

describe('expired one-time tokens', () => {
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
      with buyers as (
        insert into users (email, password_hash, role)
        values ('expired@example.com', 'hash', 'USER'),
          ('live@example.com', 'hash', 'USER')
        returning id, email
      )
      insert into one_time_tokens (user_id, purpose, token_hash, expires_at)
      select id, 'PASSWORD_RESET', email,
        now() + case email
          when 'expired@example.com' then interval '-1 second'
          else interval '1 hour'
        end
      from buyers
    `)

    await app.get(JobsService).add(JOB, {})

    await waitForJob(database, JOB, 'completed')

    const { rows } = await database.db.$client.query(
      'select token_hash as "tokenHash" from one_time_tokens',
    )

    expect(rows).toEqual([{ tokenHash: 'live@example.com' }])
  })
})
