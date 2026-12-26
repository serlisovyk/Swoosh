import { useSyncExternalStore } from 'react'
import { useSession } from '@/shared/session'
import { useChangeFavoriteMutation, useFavoriteIdsQuery } from '../queries'
import {
  readGuestFavorites,
  subscribeToGuestFavorites,
  writeGuestFavorites,
} from '../utils'
import { NO_FAVORITE_IDS } from '../constants'

export function useFavorites() {
  const {
    isLoggedIn,
    isLoading: isSessionLoading,
    errorMessage: sessionErrorMessage,
    retry: retrySession,
  } = useSession()

  const guestIds = useSyncExternalStore(
    subscribeToGuestFavorites,
    readGuestFavorites,
    () => NO_FAVORITE_IDS,
  )

  const {
    savedIds,
    errorMessage: idsErrorMessage,
    retry: retryIds,
  } = useFavoriteIdsQuery(isLoggedIn)

  const { changeSavedFavorite } = useChangeFavoriteMutation()

  const accountIds = savedIds ?? NO_FAVORITE_IDS
  const favoriteIds = isLoggedIn ? accountIds : guestIds
  const isLoadingIds = isLoggedIn && !savedIds && !idsErrorMessage
  const errorMessage = sessionErrorMessage ?? idsErrorMessage

  function toggleFavorite(productId: string) {
    const isFavorite = !favoriteIds.includes(productId)

    if (isLoggedIn) {
      void changeSavedFavorite(productId, isFavorite)

      return
    }

    const otherIds = readGuestFavorites().filter((id) => id !== productId)

    writeGuestFavorites(isFavorite ? [productId, ...otherIds] : otherIds)
  }

  async function retry() {
    if (sessionErrorMessage) {
      await retrySession()

      return
    }

    await retryIds()
  }

  return {
    favoriteIds,
    isLoading: isSessionLoading || isLoadingIds,
    errorMessage,
    retry,
    toggleFavorite,
  }
}
