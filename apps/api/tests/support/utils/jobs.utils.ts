import { setTimeout } from 'node:timers/promises'
import type { INestApplication } from '@nestjs/common'
import { createApp } from '@/app.factory'
import type { DatabaseService } from '@/common/database'
import { JobsService, type JobDefinition } from '@/common/jobs'
import { JOB_CHECK_INTERVAL_MS, JOB_CHECK_LIMIT } from './jobs.constants'
import type { QueuedLetter, StoredJob } from './jobs.types'

export async function createJobsApp(
  ...jobs: JobDefinition[]
): Promise<INestApplication> {
  const app = await createApp({ logger: false })
  const jobsService = app.get(JobsService)

  for (const job of jobs) jobsService.register(job)

  return app.init()
}

export async function waitForJob(
  { db }: DatabaseService,
  name: string,
  state: string,
): Promise<StoredJob> {
  for (;;) {
    const {
      rows: [job],
    } = await db.$client.query<StoredJob>(
      'select retry_count as "retryCount" from pgboss.job where name = $1 and state = $2',
      [name, state],
    )

    if (job) return job

    await setTimeout(JOB_CHECK_INTERVAL_MS)
  }
}

export async function waitForAllJobs(
  { db }: DatabaseService,
  name: string,
): Promise<void> {
  for (let check = 0; check < JOB_CHECK_LIMIT; check += 1) {
    const { rowCount } = await db.$client.query(
      "select from pgboss.job where name = $1 and state <> 'completed'",
      [name],
    )

    if (rowCount === 0) return

    await setTimeout(JOB_CHECK_INTERVAL_MS)
  }

  throw new Error('The jobs did not complete')
}

export async function readQueuedLetters({
  db,
}: DatabaseService): Promise<QueuedLetter[]> {
  const { rows } = await db.$client.query<{ data: QueuedLetter }>(
    "select data from pgboss.job where name = 'send-email'",
  )

  return rows.map(({ data }) => data)
}
