import { setTimeout } from 'node:timers/promises'
import { Logger, type INestApplication } from '@nestjs/common'
import {
  afterAll,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { IsString } from 'class-validator'
import { DatabaseService } from '@/common/database'
import { JobsService, type JobDefinition } from '@/common/jobs'
import { resetDatabase } from '@tests/support/utils/database.utils'
import { createJobsApp, waitForJob } from '@tests/support/utils/jobs.utils'

const JOB_DURATION_MS = 500

class Letter {
  @IsString()
  subject!: string
}

describe('JobsService with the queue', () => {
  const sendLetter = jest.fn<JobDefinition['handle']>()
  const logError = jest.spyOn(Logger.prototype, 'error')
  let app: INestApplication
  let jobsService: JobsService
  let database: DatabaseService

  beforeAll(async () => {
    const emptyApp = await createJobsApp()

    await resetDatabase(emptyApp.get(DatabaseService))

    await emptyApp.close()

    app = await createJobsApp(
      { name: 'send-letter', data: Letter, handle: sendLetter },
      { name: 'send-broken-letter', data: Letter, handle: sendLetter },
      { name: 'send-wrong-letter', data: Letter, handle: sendLetter },
      {
        name: 'send-many-letters',
        data: Letter,
        handle: sendLetter,
        retry: { retryLimit: 5 },
      },
    )
    jobsService = app.get(JobsService)
    database = app.get(DatabaseService)

    await database.db.$client.query(
      'update pgboss.queue set retry_delay = 0, retry_backoff = false',
    )
  })

  afterAll(() => app.close())

  test('runs a job with its checked data', async () => {
    sendLetter.mockReset()

    await jobsService.add('send-letter', { subject: 'Hello' })

    await waitForJob(database, 'send-letter', 'completed')

    expect(sendLetter).toHaveBeenCalledWith(
      Object.assign(new Letter(), { subject: 'Hello' }),
      expect.any(String),
    )
  })

  test('retries a failed job and keeps it as failed with the reason in the log', async () => {
    sendLetter.mockReset()
    const error = new Error('the mail server is down')

    sendLetter.mockRejectedValue(error)

    await jobsService.add('send-broken-letter', { subject: 'Hello' })

    const job = await waitForJob(database, 'send-broken-letter', 'failed')

    expect(job.retryCount).toBe(2)
    expect(sendLetter).toHaveBeenCalledTimes(3)
    expect(logError).toHaveBeenLastCalledWith(
      expect.stringMatching(/send-broken-letter .+ attempt 3/),
      error,
    )
  })

  test('gives a queue the retries of its job', async () => {
    const server = await createJobsApp({
      name: 'send-patient-letter',
      data: Letter,
      handle: sendLetter,
      retry: { retryLimit: 5, retryDelayMax: 600 },
    })

    await server.close()

    const { rows } = await database.db.$client.query(
      'select retry_limit, retry_delay, retry_delay_max from pgboss.queue where name = $1',
      ['send-patient-letter'],
    )

    expect(rows).toEqual([
      { retry_limit: 5, retry_delay: 60, retry_delay_max: 600 },
    ])
  })

  test('gives an existing queue the changed retries of its job', async () => {
    const job = { name: 'send-old-letter', data: Letter, handle: sendLetter }

    const oldServer = await createJobsApp({
      ...job,
      retry: { retryLimit: 5, retryDelayMax: 600 },
    })

    await oldServer.close()

    const newServer = await createJobsApp({ ...job, retry: { retryLimit: 3 } })

    await newServer.close()

    const { rows } = await database.db.$client.query(
      'select retry_limit, retry_delay_max from pgboss.queue where name = $1',
      ['send-old-letter'],
    )

    expect(rows).toEqual([{ retry_limit: 3, retry_delay_max: null }])
  })

  test('does not run a job with wrong data', async () => {
    sendLetter.mockReset()

    await jobsService.add('send-wrong-letter', { subject: 1 })

    await waitForJob(database, 'send-wrong-letter', 'failed')

    expect(sendLetter).not.toHaveBeenCalled()
    expect(logError).toHaveBeenLastCalledWith(
      expect.stringContaining('send-wrong-letter'),
      { subject: 'INVALID' },
    )
  })

  test('keeps a job of a transaction only when it commits', async () => {
    const rolledBack = database.db.transaction(async (tx) => {
      await jobsService.add('send-letter', { subject: 'Rolled back' }, tx)

      throw new Error('the order was not saved')
    })

    await expect(rolledBack).rejects.toThrow('the order was not saved')

    await database.db.transaction(async (tx) => {
      await jobsService.add('send-letter', { subject: 'Saved' }, tx)
    })

    const { rows } = await database.db.$client.query(
      "select data from pgboss.job where data->>'subject' in ('Rolled back', 'Saved')",
    )

    expect(rows).toEqual([{ data: { subject: 'Saved' } }])
  })

  test('adds many jobs with the retries of their queue', async () => {
    const letters = [{ subject: 'First' }, { subject: 'Second' }]

    await database.db.transaction((tx) =>
      jobsService.addMany('send-many-letters', letters, tx),
    )

    const { rows } = await database.db.$client.query(
      `select data, retry_limit from pgboss.job
       where name = 'send-many-letters' order by data->>'subject'`,
    )

    expect(rows).toEqual([
      { data: { subject: 'First' }, retry_limit: 5 },
      { data: { subject: 'Second' }, retry_limit: 5 },
    ])
  })

  test('drops many jobs of a transaction that rolls back', async () => {
    const letters = [{ subject: 'Lost 1' }, { subject: 'Lost 2' }]

    const rolledBack = database.db.transaction(async (tx) => {
      await jobsService.addMany('send-many-letters', letters, tx)

      throw new Error('the photos were not saved')
    })

    await expect(rolledBack).rejects.toThrow('the photos were not saved')

    const { rows } = await database.db.$client.query(
      "select from pgboss.job where data->>'subject' like 'Lost%'",
    )

    expect(rows).toEqual([])
  })

  test('keeps one schedule when two servers register it', async () => {
    const job = {
      name: 'close-unpaid-orders',
      handle: sendLetter,
      cron: '0 3 * * *',
    }

    const servers = [await createJobsApp(job), await createJobsApp(job)]

    const { rows } = await database.db.$client.query(
      "select name, cron from pgboss.schedule where name = 'close-unpaid-orders'",
    )

    for (const server of servers) await server.close()

    expect(rows).toEqual([{ name: 'close-unpaid-orders', cron: '0 3 * * *' }])
  })

  test('forgets a schedule that left the code', async () => {
    const job = { name: 'old-report', handle: sendLetter }

    const oldServer = await createJobsApp({ ...job, cron: '0 3 * * *' })

    await oldServer.close()

    const newServer = await createJobsApp(job)

    await newServer.close()

    const { rows } = await database.db.$client.query(
      "select name from pgboss.schedule where name = 'old-report'",
    )

    expect(rows).toEqual([])
  })

  test('finishes a running job before the database closes', async () => {
    const started = Promise.withResolvers<void>()
    const finish = Promise.withResolvers<void>()

    const server = await createJobsApp({
      name: 'resize-photo',
      data: Letter,
      handle: async () => {
        started.resolve()

        await finish.promise

        await server.get(DatabaseService).db.$client.query('select 1')
      },
    })

    await server.get(JobsService).add('resize-photo', { subject: 'Shoe' })

    await started.promise

    const closing = server.close()

    await setTimeout(JOB_DURATION_MS)

    finish.resolve()

    await closing

    const job = await waitForJob(database, 'resize-photo', 'completed')

    expect(job.retryCount).toBe(0)
  })
})
