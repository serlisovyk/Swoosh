'use client'

import { useSearchParams } from 'next/navigation'
import { ProductGridSkeleton } from '@/features/products'
import { LoadFailure } from '@/shared/components'
import { useFavorites } from '@/shared/favorites'
import { useSession } from '@/shared/session'
import { readPageNumber } from '@/shared/utils'
import { LAST_POSSIBLE_PAGE } from '../../constants'
import { EmptyFavorites } from '../empty-favorites'
import { GuestFavorites } from '../guest-favorites'
import { SavedFavorites } from '../saved-favorites'

export function FavoritesContent() {
  const { isLoggedIn } = useSession()
  const { favoriteIds, isLoading, errorMessage, retry } = useFavorites()
  const searchParams = useSearchParams()

  const page = readPageNumber(searchParams.get('page'), LAST_POSSIBLE_PAGE)

  if (errorMessage) {
    return <LoadFailure message={errorMessage} onRetry={retry} />
  }

  if (isLoading) return <ProductGridSkeleton />

  if (favoriteIds.length === 0) return <EmptyFavorites />

  if (isLoggedIn) {
    return <SavedFavorites page={page} favoriteIds={favoriteIds} />
  }

  return <GuestFavorites page={page} favoriteIds={favoriteIds} />
}
