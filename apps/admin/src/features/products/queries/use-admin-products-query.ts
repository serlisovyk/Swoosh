import { useQuery } from '@apollo/client/react'
import { toApiFailure } from '@/shared/apollo'
import {
  AdminProductsDocument,
  type AdminProductsInput,
} from '@/shared/graphql/generated'
import { toShownData } from '@/shared/utils'

export function useAdminProductsQuery(input: AdminProductsInput) {
  const { data, previousData, loading, error, refetch } = useQuery(
    AdminProductsDocument,
    { fetchPolicy: 'cache-and-network', variables: { input } },
  )

  const shownData = toShownData(data, previousData, error)
  const errorMessage = error && toApiFailure(error).message

  async function retry() {
    await refetch().catch(() => {})
  }

  return {
    productsPage: shownData?.adminProducts,
    isLoading: loading,
    errorMessage,
    retry,
  }
}
