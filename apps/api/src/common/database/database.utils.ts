import { DrizzleQueryError } from 'drizzle-orm'
import { DatabaseError } from 'pg'

export function toDatabaseError(error: unknown): DatabaseError | undefined {
  const cause = error instanceof DrizzleQueryError ? error.cause : undefined

  if (cause instanceof DatabaseError) return cause

  return
}
