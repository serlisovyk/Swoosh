import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Pagination } from '@swoosh/ui'
import { ProductGrid, ProductGridSkeleton } from '@/features/products'
import { getFavoritesHref } from '../../utils'
import { FAVORITES_PAGE_SIZE } from '../../constants'
import type { FavoritesListProps } from '../../types'
import { EmptyFavorites } from '../empty-favorites'
import { FavoritesUnavailable } from '../favorites-unavailable'

export function FavoritesList({
  page,
  favoriteIds,
  favoritesPage,
  isLoading,
  errorMessage,
  onRetry,
}: FavoritesListProps) {
  if (errorMessage) {
    return <FavoritesUnavailable message={errorMessage} onRetry={onRetry} />
  }

  if (!favoritesPage) return <ProductGridSkeleton />

  if (favoritesPage.total === 0) return <EmptyFavorites />

  const totalPages = Math.ceil(favoritesPage.total / FAVORITES_PAGE_SIZE)

  if (!isLoading && page > totalPages) redirect(getFavoritesHref(totalPages))

  const shownProducts = favoritesPage.items.filter(({ id }) =>
    favoriteIds.includes(id),
  )

  return (
    <>
      <ProductGrid products={shownProducts} isFirstRowEager />
      <Pagination
        as={Link}
        currentPage={page}
        totalPages={totalPages}
        getHref={getFavoritesHref}
      />
    </>
  )
}
