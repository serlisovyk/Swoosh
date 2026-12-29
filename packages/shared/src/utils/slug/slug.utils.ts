import {
  NOT_IN_SLUG_PATTERN,
  SLUG_EDGE_PATTERN,
  SLUG_MAX_LENGTH,
} from '../../constants'

export function toSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(NOT_IN_SLUG_PATTERN, '-')
    .slice(0, SLUG_MAX_LENGTH)
    .replace(SLUG_EDGE_PATTERN, '')
}
