import { createHash } from 'node:crypto'
import type { DatabaseService } from '@/common/database'
import type { QueuedLetter } from './jobs.types'
import type { NewToken, StoredToken } from './tokens.types'

export function toHash(token: string): string {
  return createHash('sha256').update(token).digest('hex')
}

export function readLinkToken(
  letter: QueuedLetter | undefined,
  page: string,
  port = 3100,
): string {
  const link = new RegExp(`localhost:${port}/${page}\\?token=([\\w-]+)`)

  const [, token] = link.exec(letter?.text ?? '') ?? []

  if (!token) throw new Error('The letter has no link')

  return token
}

export async function insertToken(
  { db }: DatabaseService,
  { email, purpose, token, lifetime, newEmail }: NewToken,
): Promise<void> {
  await db.$client.query(
    `insert into one_time_tokens
      (user_id, purpose, token_hash, new_email, expires_at)
    select id, $1, $2, $3, now() + $4::interval from users where email = $5`,
    [purpose, toHash(token), newEmail ?? null, lifetime, email],
  )
}

export async function findStoredTokens({
  db,
}: DatabaseService): Promise<StoredToken[]> {
  const { rows } = await db.$client.query<StoredToken>(
    `select purpose, token_hash as "tokenHash", new_email as "newEmail",
      extract(epoch from expires_at - now())::float as "secondsLeft"
    from one_time_tokens`,
  )

  return rows
}
