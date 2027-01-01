import { useQuery } from '@apollo/client/react'
import { CustomerDocument } from '@/shared/graphql/generated'
import { readRecordFailure } from '@/shared/record'

export function useCustomerQuery(id: string) {
  const { data, error, refetch } = useQuery(CustomerDocument, {
    fetchPolicy: 'cache-and-network',
    variables: { id },
  })

  const { isNotFound, errorMessage } = readRecordFailure(error)

  async function retry() {
    await refetch().catch(() => {})
  }

  return {
    customer: error ? undefined : data?.customer,
    isNotFound,
    errorMessage,
    retry,
  }
}
