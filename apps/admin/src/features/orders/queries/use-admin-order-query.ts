import { useQuery } from '@apollo/client/react'
import { toApiFailure } from '@/shared/apollo'
import { AdminOrderDocument } from '@/shared/graphql/generated'
import { MISSING_ORDER_CODES } from '../constants'

export function useAdminOrderQuery(id: string) {
  const { data, error, refetch } = useQuery(AdminOrderDocument, {
    fetchPolicy: 'cache-and-network',
    variables: { id },
  })

  const failure = error && toApiFailure(error)
  const isNotFound =
    failure !== undefined && MISSING_ORDER_CODES.includes(failure.code)

  async function retry() {
    await refetch().catch(() => {})
  }

  return {
    order: error ? undefined : data?.adminOrder,
    isNotFound,
    errorMessage: failure?.message,
    retry,
  }
}
