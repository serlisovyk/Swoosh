import { and, gte, lt, type SQL } from 'drizzle-orm'
import type { PgColumn } from 'drizzle-orm/pg-core'
import type { Period } from '../types'

export function isInPeriod(
  column: PgColumn,
  { since, until }: Period,
): SQL | undefined {
  const isBeforeEnd = until ? lt(column, until) : undefined

  return and(gte(column, since), isBeforeEnd)
}
