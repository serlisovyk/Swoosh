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
import { createTestApp } from '@tests/support/utils/app.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'
import { waitForJob } from '@tests/support/utils/jobs.utils'

const JOB_TIMEOUT_MS = 20000

const JOB = 'remove-abandoned-carts'

jest.setTimeout(JOB_TIMEOUT_MS)

describe('abandoned carts', () => {
  let app: INestApplication
  let database: DatabaseService

  beforeAll(async () => {
    const emptyApp = await createTestApp()

    await resetDatabase(emptyApp.get(DatabaseService))

    await emptyApp.close()

    app = await createTestApp()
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

  test('are the carts of guests that were not changed for 30 days', async () => {
    await database.db.$client.query(
      `insert into users (email, password_hash, role)
       values ('buyer@example.com', 'hash', 'USER')`,
    )
    await database.db.$client.query(
      `insert into carts (token_hash, updated_at)
       values ('old', now() - interval '31 days'),
              ('fresh', now() - interval '29 days')`,
    )
    await database.db.$client.query(
      `insert into carts (user_id, updated_at)
       select id, now() - interval '31 days' from users`,
    )

    await app.get(JobsService).add(JOB, {})

    await waitForJob(database, JOB, 'completed')

    const { rows } = await database.db.$client.query(
      'select token_hash as "tokenHash" from carts order by token_hash',
    )

    expect(rows).toEqual([{ tokenHash: 'fresh' }, { tokenHash: null }])
  })
})
