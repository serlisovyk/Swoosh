import { LIKE_WILDCARD_PATTERN } from '../constants'

export function toContainsPattern(text: string): string {
  const escaped = text.replace(LIKE_WILDCARD_PATTERN, '\\$&')

  return `%${escaped}%`
}
