import type { INestApplication } from '@nestjs/common'
import { DatabaseService } from '@/common/database'
import { askAs } from './account.utils'
import { readQueuedLetters } from './jobs.utils'
import { readLinkToken } from './tokens.utils'
import { REQUEST } from './email-change.constants'

export async function requestAndReadEmailChange(
  app: INestApplication,
  cookie: string,
  input: object,
): Promise<string> {
  const database = app.get(DatabaseService)

  await askAs(app, cookie, REQUEST, { input })

  const [letter] = await readQueuedLetters(database)

  await database.db.$client.query('delete from pgboss.job')

  return readLinkToken(letter, 'confirm-email-change')
}
