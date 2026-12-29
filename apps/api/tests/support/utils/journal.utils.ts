import type { INestApplication } from '@nestjs/common'
import { DatabaseService } from '@/common/database'
import { askAs, registerCustomer } from './account.utils'
import { JOURNAL } from './journal.constants'
import type { JournalReply } from './journal.types'

export function askJournal(
  app: INestApplication,
  cookie: string,
  input: object = {},
): Promise<unknown> {
  return askAs(app, cookie, JOURNAL, { input })
}

export async function readEntries(
  app: INestApplication,
  cookie: string,
  input: object = {},
): Promise<JournalReply['data']['journal']['items']> {
  const reply = await askJournal(app, cookie, input)

  if (!isJournal(reply)) throw new Error(JSON.stringify(reply))

  return reply.data.journal.items
}

function isJournal(reply: unknown): reply is JournalReply {
  return (
    typeof reply === 'object' &&
    reply !== null &&
    'data' in reply &&
    reply.data !== null
  )
}

export async function forgetJournal(app: INestApplication): Promise<void> {
  await app.get(DatabaseService).db.$client.query('delete from journal_entries')
}

export async function registerStaff(
  app: INestApplication,
  email: string,
  role: string,
): Promise<string> {
  const cookie = await registerCustomer(app, email, 'secret123')

  await app
    .get(DatabaseService)
    .db.$client.query('update users set role = $1 where email = $2', [
      role,
      email,
    ])

  return cookie
}
