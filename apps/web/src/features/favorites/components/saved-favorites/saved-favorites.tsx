'use client'

import { useSavedFavoritesQuery } from '../../queries'
import type { FavoritesProps } from '../../types'
import { FavoritesList } from '../favorites-list'

export function SavedFavorites({ page, favoriteIds }: FavoritesProps) {
  const { favoritesPage, isLoading, errorMessage, retry } =
    useSavedFavoritesQuery(page)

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
