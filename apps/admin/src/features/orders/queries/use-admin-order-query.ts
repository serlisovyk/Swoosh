import { skipToken, useQuery } from '@apollo/client/react'
import { AdminOrderDocument } from '@/shared/graphql/generated'
import { readRecordFailure } from '@/shared/record'

export function useAdminOrderQuery(id: string, isStaff: boolean) {
  const { data, error, refetch } = useQuery(
    AdminOrderDocument,
    isStaff
      ? { fetchPolicy: 'cache-and-network', variables: { id } }
      : skipToken,
  )

  const { isNotFound, errorMessage } = readRecordFailure(error)

  async function retry() {
    await refetch().catch(() => {})
  }

  return {
    order: error ? undefined : data?.adminOrder,
    isNotFound,
    errorMessage,
    retry,
  }
}
