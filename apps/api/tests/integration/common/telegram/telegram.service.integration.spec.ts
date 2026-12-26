import { ConfigService } from '@nestjs/config'
import {
  afterAll,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { Telegraf } from 'telegraf'
import type { AppEnv } from '@/common/config'
import { DatabaseService } from '@/common/database'
import { JobsService } from '@/common/jobs'
import { TelegramService } from '@/common/telegram'
import { resetDatabase } from '@tests/support/utils/database.utils'
import { waitForJob } from '@tests/support/utils/jobs.utils'

describe('TelegramService with the queue', () => {
  const configService = new ConfigService<AppEnv, true>({
    database: { url: process.env.DATABASE_URL },
    telegram: { botToken: '1:not-a-real-token', chatId: '-100123' },
  })
  const database = new DatabaseService(configService)
  const jobsService = new JobsService(configService)
  const bot = new Telegraf('1:not-a-real-token')
  const telegramService = new TelegramService(configService, jobsService, bot)
  const call = jest.spyOn(bot.telegram, 'callApi')

  beforeAll(async () => {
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

  test('keeps trying a message for hours', async () => {
    const { rows } = await database.db.$client.query(
      "select retry_limit, retry_delay_max from pgboss.queue where name = 'send-telegram-message'",
    )

    expect(rows).toEqual([{ retry_limit: 20, retry_delay_max: 3600 }])
  })

  test('sends the message after Telegram was down', async () => {
    call
      .mockRejectedValueOnce(new TypeError('fetch failed'))
      .mockResolvedValueOnce(true)

    await telegramService.sendRegistration()

    const job = await waitForJob(database, 'send-telegram-message', 'completed')

    expect(job.retryCount).toBe(1)
    expect(call).toHaveBeenCalledTimes(2)
  })

  test('does not send a message of a rolled back transaction', async () => {
    await database.db.$client.query('delete from pgboss.job')

    const rolledBack = database.db.transaction(async (transaction) => {
      await telegramService.sendRegistration(transaction)

      throw new Error('the change was not saved')
    })

    await expect(rolledBack).rejects.toThrow('the change was not saved')

    const { rows } = await database.db.$client.query(
      "select id from pgboss.job where name = 'send-telegram-message'",
    )

    expect(rows).toEqual([])
  })
})
