'use client'

import { useGuestFavoritesQuery } from '../../queries'
import type { FavoritesProps } from '../../types'
import { FavoritesList } from '../favorites-list'

export function GuestFavorites({ page, favoriteIds }: FavoritesProps) {
  const { favoritesPage, isLoading, errorMessage, retry } =
    useGuestFavoritesQuery(favoriteIds, page)

  return (
    <FavoritesList
      page={page}
      favoriteIds={favoriteIds}
      favoritesPage={favoritesPage}
      isLoading={isLoading}
      errorMessage={errorMessage}
      onRetry={retry}
    />
  )
}
