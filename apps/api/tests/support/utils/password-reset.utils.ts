import type { INestApplication } from '@nestjs/common'
import { DatabaseService } from '@/common/database'
import { sendQuery } from './app.utils'
import { readQueuedLetters, waitForJob } from './jobs.utils'
import { REQUEST } from './password-reset.constants'
import type { QueuedLetter } from './jobs.types'

export async function requestResetLetters(
  app: INestApplication,
  email: string,
): Promise<QueuedLetter[]> {
  const database = app.get(DatabaseService)

  await database.db.$client.query('delete from pgboss.job')

  await sendQuery(app, REQUEST, { input: { email } })

  await waitForJob(database, 'request-password-reset', 'completed')

  const letters = await readQueuedLetters(database)

  return letters.filter(({ subject }) => subject.startsWith('Password reset'))
}
