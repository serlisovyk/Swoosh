import { useQuery } from '@apollo/client/react'
import { toApiFailure } from '@/shared/apollo'
import { FavoritesDocument } from '@/shared/graphql/generated'
import { FAVORITES_PAGE_SIZE } from '../constants'

export function useSavedFavoritesQuery(page: number) {
  const { data, previousData, loading, error, refetch } = useQuery(
    FavoritesDocument,
    {
      ssr: false,
      variables: { input: { page, pageSize: FAVORITES_PAGE_SIZE } },
    },
  )

  const shownData = data ?? previousData
  const errorMessage = error && toApiFailure(error).message

  async function retry() {
    await refetch().catch(() => {})
  }

  return {
    favoritesPage: shownData?.favorites,
    isLoading: loading,
    errorMessage,
    retry,
  }
}
