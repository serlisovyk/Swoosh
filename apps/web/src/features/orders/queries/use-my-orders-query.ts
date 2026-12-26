import { useQuery } from '@apollo/client/react'
import { toApiFailure } from '@/shared/apollo'
import { MyOrdersDocument } from '@/shared/graphql/generated'
import { ORDERS_PAGE_SIZE } from '../constants'

export function useMyOrdersQuery(page: number) {
  const { data, previousData, loading, error, refetch } = useQuery(
    MyOrdersDocument,
    {
      ssr: false,
      fetchPolicy: 'cache-and-network',
      variables: { input: { page, pageSize: ORDERS_PAGE_SIZE } },
    },
  )

  const shownData = data ?? previousData
  const errorMessage = error && toApiFailure(error).message

  async function retry() {
    await refetch().catch(() => {})
  }

  return {
    ordersPage: shownData?.myOrders,
    isLoading: loading,
    errorMessage,
    retry,
  }
}
