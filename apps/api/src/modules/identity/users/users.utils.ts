import { ilike, or, type SQL } from 'drizzle-orm'
import { toContainsPattern } from '@/shared/utils'
import { users } from './users.tables'

export function normalizeEmail(value: unknown): unknown {
  if (typeof value !== 'string') return value

  return value.trim().toLowerCase()
}

export function isFoundBy(search: string): SQL | undefined {
  const pattern = toContainsPattern(search)

  return or(ilike(users.email, pattern), ilike(users.name, pattern))
}

export function isOnlyAdmin(adminIds: string[], userId: string): boolean {
  return adminIds.length === 1 && adminIds.includes(userId)
}
