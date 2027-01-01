import { useQuery } from '@apollo/client/react'
import { toApiFailure } from '@/shared/apollo'
import { CustomersDocument } from '@/shared/graphql/generated'
import { toShownData } from '@/shared/utils'
import { CUSTOMER_ROLES, CUSTOMERS_PAGE_SIZE } from '../constants'

export function useCustomersQuery(search: string, page: number) {
  const input = {
    page,
    pageSize: CUSTOMERS_PAGE_SIZE,
    roles: CUSTOMER_ROLES,
    ...(search && { search }),
  }

  const { data, previousData, loading, error, refetch } = useQuery(
    CustomersDocument,
    { fetchPolicy: 'cache-and-network', variables: { input } },
  )

  const shownData = toShownData(data, previousData, error)
  const errorMessage = error && toApiFailure(error).message

  async function retry() {
    await refetch().catch(() => {})
  }

  return {
    customersPage: shownData?.users,
    isLoading: loading,
    errorMessage,
    retry,
  }
}
