import { useQuery } from '@apollo/client/react'
import { toApiFailure } from '@/shared/apollo'
import { ShopDetailsDocument } from '@/shared/graphql/generated'

export function useShopDetailsQuery() {
  const { data, previousData, loading, error, refetch } = useQuery(
    ShopDetailsDocument,
    { fetchPolicy: 'network-only' },
  )

  const shopDetails = data ?? previousData
  const errorMessage = error && toApiFailure(error).message

  async function reload() {
    await refetch().catch(() => undefined)
  }

  return { shopDetails, isLoading: loading, errorMessage, reload }
}
