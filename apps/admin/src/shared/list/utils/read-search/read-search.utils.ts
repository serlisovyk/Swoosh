import { SEARCH_MAX_LENGTH } from '../../constants'

export function readSearch(text: string): string {
  return text.trim().slice(0, SEARCH_MAX_LENGTH).trim()
}
