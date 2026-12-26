import type { FavoritesQuery } from '@/shared/graphql/generated'

export type FavoritesPage = FavoritesQuery['favorites']

export interface FavoritesProps {
  page: number
  favoriteIds: string[]
}

export interface FavoritesListProps extends FavoritesProps {
  favoritesPage: FavoritesPage | undefined
  isLoading: boolean
  errorMessage: string | undefined
  onRetry: () => Promise<void>
}

export interface FavoritesUnavailableProps {
  message: string
  onRetry: () => Promise<void>
}
