import { LIKE_WILDCARD_PATTERN } from './users.constants'

export function toContainsPattern(text: string): string {
  const escaped = text.replace(LIKE_WILDCARD_PATTERN, '\\$&')

  return `%${escaped}%`
}

export function normalizeEmail(value: unknown): unknown {
  if (typeof value !== 'string') return value

  return value.trim().toLowerCase()
}
