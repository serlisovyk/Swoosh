import { useQuery } from '@apollo/client/react'
import { toApiFailure } from '@/shared/apollo'
import { CustomerOrdersDocument } from '@/shared/graphql/generated'
import { toShownData } from '@/shared/utils'
import { CUSTOMER_ORDERS_PAGE_SIZE } from '../constants'

export function useCustomerOrdersQuery(id: string, page: number) {
  const input = { page, pageSize: CUSTOMER_ORDERS_PAGE_SIZE }

  const { data, previousData, loading, error, refetch } = useQuery(
    CustomerOrdersDocument,
    { fetchPolicy: 'cache-and-network', variables: { id, input } },
  )

  const shownData = toShownData(data, previousData, error)
  const errorMessage = error && toApiFailure(error).message

  async function retry() {
    await refetch().catch(() => {})
  }

  return {
    ordersPage: shownData?.customerOrders,
    isLoading: loading,
    errorMessage,
    retry,
  }
}
