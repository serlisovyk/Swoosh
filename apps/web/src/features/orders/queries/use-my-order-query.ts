import { useQuery } from '@apollo/client/react'
import { MyOrderDocument } from '@/shared/graphql/generated'
import { readOrderFailure } from '../utils'

export function useMyOrderQuery(id: string) {
  const { data, error, refetch } = useQuery(MyOrderDocument, {
    ssr: false,
    fetchPolicy: 'cache-and-network',
    variables: { id },
  })

  const { isMissing, errorMessage } = readOrderFailure(error)

  async function retry() {
    await refetch().catch(() => {})
  }

  return {
    order: data?.myOrder,
    isNotFound: isMissing,
    errorMessage,
    retry,
  }
}
