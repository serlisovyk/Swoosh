import { useQuery } from '@apollo/client/react'
import { toApiFailure } from '@/shared/apollo'
import { FavoriteProductCardsDocument } from '@/shared/graphql/generated'
import { FAVORITES_PAGE_SIZE } from '../constants'

export function useGuestFavoritesQuery(productIds: string[], page: number) {
  const { data, previousData, loading, error, refetch } = useQuery(
    FavoriteProductCardsDocument,
    {
      ssr: false,
      variables: {
        input: { productIds, page, pageSize: FAVORITES_PAGE_SIZE },
      },
    },
  )

  const shownData = data ?? previousData
  const errorMessage = error && toApiFailure(error).message

  async function retry() {
    await refetch().catch(() => {})
  }

  return {
    favoritesPage: shownData?.productsByIds,
    isLoading: loading,
    errorMessage,
    retry,
  }
}
