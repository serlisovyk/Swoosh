import type { DatabaseService } from '@/common/database'
import { readQueuedLetters, waitForJob } from './jobs.utils'
import { EMAIL } from './email-confirmation.constants'
import type { QueuedLetter } from './jobs.types'

export async function readConfirmationDate({
  db,
}: DatabaseService): Promise<Date | null | undefined> {
  const { rows } = await db.$client.query<{ date: Date | null }>(
    'select email_confirmed_at as date from users where email = $1',
    [EMAIL],
  )

  return rows[0]?.date
}

export async function findConfirmationLetters(
  database: DatabaseService,
): Promise<QueuedLetter[]> {
  await waitForJob(database, 'send-email-confirmation', 'completed')

  return readQueuedLetters(database)
}
