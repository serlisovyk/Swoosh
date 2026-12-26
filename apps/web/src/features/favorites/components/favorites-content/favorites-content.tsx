'use client'

import { useSearchParams } from 'next/navigation'
import { ProductGridSkeleton } from '@/features/products'
import { useFavorites } from '@/shared/favorites'
import { useSession } from '@/shared/session'
import { readPageNumber } from '../../utils'
import { EmptyFavorites } from '../empty-favorites'
import { FavoritesUnavailable } from '../favorites-unavailable'
import { GuestFavorites } from '../guest-favorites'
import { SavedFavorites } from '../saved-favorites'

export function FavoritesContent() {
  const { isLoggedIn } = useSession()
  const { favoriteIds, isLoading, errorMessage, retry } = useFavorites()
  const searchParams = useSearchParams()

  const page = readPageNumber(searchParams.get('page'))

  if (errorMessage) {
    return <FavoritesUnavailable message={errorMessage} onRetry={retry} />
  }

  if (isLoading) return <ProductGridSkeleton />

  if (favoriteIds.length === 0) return <EmptyFavorites />

  if (isLoggedIn) {
    return <SavedFavorites page={page} favoriteIds={favoriteIds} />
  }

  return <GuestFavorites page={page} favoriteIds={favoriteIds} />
}
