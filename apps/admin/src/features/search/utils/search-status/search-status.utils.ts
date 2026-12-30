import { HINTS, SEARCHING_MESSAGE } from '../../constants'
import type { SearchStatus, SearchStatusParts } from '../../types'

export function toSearchStatus({
  viewer,
  text,
  isTooShort,
  isSearching,
  hasFailed,
  foundCount,
}: SearchStatusParts): SearchStatus {
  if (isTooShort) return { message: HINTS[viewer], isShown: true }

  if (isSearching) return { message: SEARCHING_MESSAGE, isShown: false }

  if (hasFailed) return { message: '', isShown: false }

  if (foundCount === 0) {
    return { message: `Nothing found for “${text}”.`, isShown: true }
  }

  const noun = foundCount === 1 ? 'result' : 'results'

  return { message: `${foundCount} ${noun}`, isShown: false }
}
