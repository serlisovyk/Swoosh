import { SEARCH_TEXT_MIN_LENGTH } from '@swoosh/shared'
import { toApiFailure } from '@/shared/apollo'
import { useAdminSearchQuery, useGuestSearchQuery } from '../queries'
import { toAdminGroups, toGuestGroups } from '../utils'
import { SEARCH_VIEWER } from '../constants'
import type { SearchViewer } from '../types'
import { useSettledText } from './use-settled-text'

export function useSearch(typedText: string, viewer: SearchViewer) {
  const text = typedText.trim()

  const settledText = useSettledText(text)

  const isTooShort = text.length < SEARCH_TEXT_MIN_LENGTH
  const isWaiting = settledText !== text
  const askedText = isTooShort || isWaiting ? undefined : text
  const isGuest = viewer === SEARCH_VIEWER.GUEST

  const admin = useAdminSearchQuery(isGuest ? undefined : askedText)
  const guest = useGuestSearchQuery(isGuest ? askedText : undefined)

  const { error, isLoading, retry } = isGuest ? guest : admin

  const isSearching = !isTooShort && (isWaiting || isLoading)
  const failure = isSearching ? undefined : error
  const errorMessage = failure && toApiFailure(failure).message

  function readGroups() {
    if (!askedText || isSearching || error) return []

    if (admin.adminSearch) return toAdminGroups(admin.adminSearch, askedText)

    if (guest.guestSearch) return toGuestGroups(guest.guestSearch, askedText)

    return []
  }

  const groups = readGroups()

  return {
    text,
    groups,
    isTooShort,
    isSearching,
    errorMessage,
    retry,
  }
}
