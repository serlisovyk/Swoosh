import { sql, type SQL } from 'drizzle-orm'
import type { PgColumn } from 'drizzle-orm/pg-core'
import { days } from './time.utils'

export function toDayStart(moment: Date): Date {
  return new Date(new Date(moment).setUTCHours(0, 0, 0, 0))
}

export function addDays(moment: Date, count: number): Date {
  return new Date(moment.getTime() + days(count))
}

export function toDayKey(moment: Date): string {
  return moment.toISOString().slice(0, 10)
}

export function toUtcDay(column: PgColumn): SQL<string> {
  return sql<string>`to_char(${column} at time zone 'UTC', 'YYYY-MM-DD')`
}
