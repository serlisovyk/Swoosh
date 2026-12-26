import { skipToken, useQuery } from '@apollo/client/react'
import { toApiFailure } from '@/shared/apollo'
import { FavoriteProductIdsDocument } from '@/shared/graphql/generated'

export function useFavoriteIdsQuery(isLoggedIn: boolean) {
  const { data, error, refetch } = useQuery(
    FavoriteProductIdsDocument,
    isLoggedIn ? { ssr: false } : skipToken,
  )

  const errorMessage = error && toApiFailure(error).message

  async function retry() {
    await refetch().catch(() => {})
  }

  return { savedIds: data?.favoriteProductIds, errorMessage, retry }
}
