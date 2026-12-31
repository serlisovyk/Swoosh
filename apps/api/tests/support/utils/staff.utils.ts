import type { INestApplication } from '@nestjs/common'
import { DatabaseService } from '@/common/database'
import { askAs } from './account.utils'
import { queryRows } from './database.utils'
import { readQueuedLetters } from './jobs.utils'
import { readLinkToken } from './tokens.utils'
import { INVITE, INVITEE } from './staff.constants'

export function invite(
  app: INestApplication,
  cookie: string,
  changes: object = {},
): Promise<unknown> {
  const input = { ...INVITEE, ...changes }

  return askAs(app, cookie, INVITE, { input })
}

export async function readInvitationTokens(
  app: INestApplication,
): Promise<string[]> {
  const letters = await readQueuedLetters(app.get(DatabaseService))

  return letters
    .filter(({ subject }) => subject.startsWith('Your invitation'))
    .map((letter) => readLinkToken(letter, 'accept-invitation', 5200))
}

export async function inviteAndReadToken(
  app: INestApplication,
  cookie: string,
  changes: object = {},
): Promise<string> {
  await app
    .get(DatabaseService)
    .db.$client.query('delete from pgboss.job where name = $1', ['send-email'])

  await invite(app, cookie, changes)

  const [token] = await readInvitationTokens(app)

  if (!token) throw new Error('No invitation was sent')

  return token
}

export async function readInvitationId(app: INestApplication): Promise<string> {
  const [invitation] = await queryRows<{ id: string }>(
    app.get(DatabaseService),
    'select id from staff_invitations',
  )

  return invitation?.id ?? ''
}
