import { skipToken, useQuery } from '@apollo/client/react'
import { readOrderFailure } from '@/features/orders'
import { OrderByRequestDocument } from '@/shared/graphql/generated'

export function useOrderByRequestQuery(requestId: string | null) {
  const { data, error, refetch } = useQuery(
    OrderByRequestDocument,
    requestId ? { variables: { input: { requestId } }, ssr: false } : skipToken,
  )

  const { isMissing, errorMessage } = readOrderFailure(error)

  async function retry() {
    await refetch().catch(() => {})
  }

  return {
    order: data?.orderByRequest,
    isNotFound: !requestId || isMissing,
    errorMessage,
    retry,
  }
}
