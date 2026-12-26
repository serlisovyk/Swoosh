import { skipToken, useQuery } from '@apollo/client/react'
import { toApiFailure } from '@/shared/apollo'
import { OrderByRequestDocument } from '@/shared/graphql/generated'
import { MISSING_ORDER_CODES } from '../constants'

export function useOrderByRequestQuery(requestId: string | null) {
  const { data, error, refetch } = useQuery(
    OrderByRequestDocument,
    requestId ? { variables: { input: { requestId } }, ssr: false } : skipToken,
  )

  const failure = error && toApiFailure(error)

  const isMissing = MISSING_ORDER_CODES.some((code) => code === failure?.code)

  async function retry() {
    await refetch().catch(() => {})
  }

  return {
    order: data?.orderByRequest,
    isNotFound: !requestId || isMissing,
    errorMessage: failure?.message,
    retry,
  }
}
