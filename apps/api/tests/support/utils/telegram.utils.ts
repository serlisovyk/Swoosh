import type { INestApplication } from '@nestjs/common'
import { jest } from '@jest/globals'
import { DatabaseService } from '@/common/database'
import { JobsService } from '@/common/jobs'

const MESSAGE_JOB = 'send-telegram-message'

export async function readQueuedMessages(
  app: INestApplication,
): Promise<string[]> {
  const { rows } = await app
    .get(DatabaseService)
    .db.$client.query<{ text: string }>(
      `select data->>'text' as text from pgboss.job
        where name = $1 order by created_on`,
      [MESSAGE_JOB],
    )

  return rows.map(({ text }) => text)
}

export async function forgetMessages(app: INestApplication): Promise<void> {
  await app
    .get(DatabaseService)
    .db.$client.query('delete from pgboss.job where name = $1', [MESSAGE_JOB])
}

export function failAfterMessage(app: INestApplication): void {
  const jobsService = app.get(JobsService)
  const add = jobsService.add.bind(jobsService)

  jest
    .spyOn(jobsService, 'add')
    .mockImplementation(async (name, data, transaction) => {
      await add(name, data, transaction)

      if (name === MESSAGE_JOB) throw new Error('the change was not saved')
    })
}
