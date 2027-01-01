import { skipToken, useQuery } from '@apollo/client/react'
import { toApiFailure } from '@/shared/apollo'
import {
  AdminOrdersDocument,
  type AdminOrdersInput,
} from '@/shared/graphql/generated'
import { toShownData } from '@/shared/utils'

export function useAdminOrdersQuery(input: AdminOrdersInput, isStaff: boolean) {
  const { data, previousData, loading, error, refetch } = useQuery(
    AdminOrdersDocument,
    isStaff
      ? { fetchPolicy: 'cache-and-network', variables: { input } }
      : skipToken,
  )

  const shownData = toShownData(data, previousData, error)
  const errorMessage = error && toApiFailure(error).message

  async function retry() {
    await refetch().catch(() => {})
  }

  return {
    ordersPage: shownData?.adminOrders,
    isLoading: loading,
    errorMessage,
    retry,
  }
}
