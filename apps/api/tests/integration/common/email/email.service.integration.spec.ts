import { ConfigService } from '@nestjs/config'
import {
  afterAll,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import type { AppEnv } from '@/common/config'
import { DatabaseService } from '@/common/database'
import { EmailService } from '@/common/email/email.service'
import { JobsService } from '@/common/jobs'
import { resetDatabase } from '@tests/support/utils/database.utils'
import { waitForJob } from '@tests/support/utils/jobs.utils'

const JOB_TIMEOUT_MS = 20000

jest.setTimeout(JOB_TIMEOUT_MS)

const RECIPIENT = {
  to: 'jane@example.com',
  name: 'Jane',
  token: 'a-token',
}

describe('EmailService with the queue', () => {
  const resend = jest.fn<typeof fetch>()
  const configService = new ConfigService<AppEnv, true>({
    app: { webUrl: 'http://localhost:3100' },
    database: { url: process.env.DATABASE_URL },
    email: {
      resend: { apiKey: 're_not_a_real_key', from: 'shop@example.com' },
    },
  })
  const database = new DatabaseService(configService)
  const jobsService = new JobsService(configService)
  const emailService = new EmailService(configService, jobsService)

  beforeAll(async () => {
    jest.spyOn(globalThis, 'fetch').mockImplementation(resend)

    await resetDatabase(database)

    await jobsService.onApplicationBootstrap()

    await database.db.$client.query(
      'update pgboss.queue set retry_delay = 0, retry_backoff = false',
    )
  })

  afterAll(async () => {
    jest.restoreAllMocks()

    await jobsService.beforeApplicationShutdown()

    await database.onApplicationShutdown()
  })

  test('keeps trying a letter for hours', async () => {
    const { rows } = await database.db.$client.query(
      "select retry_limit, retry_delay_max from pgboss.queue where name = 'send-email'",
    )

    expect(rows).toEqual([{ retry_limit: 20, retry_delay_max: 3600 }])
  })

  test('succeeds while Resend is down and sends the letter after', async () => {
    resend
      .mockRejectedValueOnce(new TypeError('fetch failed'))
      .mockResolvedValueOnce(Response.json({ id: 'an-id' }))

    await expect(emailService.sendWelcome(RECIPIENT)).resolves.toBeUndefined()

    const job = await waitForJob(database, 'send-email', 'completed')

    const keys = resend.mock.calls.map((call) =>
      new Request(...call).headers.get('Idempotency-Key'),
    )

    expect(job.retryCount).toBe(1)
    expect(keys).toEqual([expect.any(String), keys[0]])
  })

  test('does not send a letter of a rolled back transaction', async () => {
    const rolledBack = database.db.transaction(async (tx) => {
      await emailService.sendWelcome(
        { to: 'rolled-back@example.com', name: null, token: 'a-token' },
        tx,
      )

      throw new Error('the order was not saved')
    })

    await expect(rolledBack).rejects.toThrow('the order was not saved')

    const { rows } = await database.db.$client.query(
      "select id from pgboss.job where data->>'to' = 'rolled-back@example.com'",
    )

    expect(rows).toEqual([])
  })
})
