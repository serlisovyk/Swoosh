import { skipToken, useQuery } from '@apollo/client/react'
import { OrderByTokenDocument } from '@/shared/graphql/generated'
import { readOrderFailure } from '../utils'

export function useOrderByTokenQuery(token: string | null) {
  const { data, error, refetch } = useQuery(
    OrderByTokenDocument,
    token ? { variables: { input: { token } }, ssr: false } : skipToken,
  )

  const { isMissing, errorMessage } = readOrderFailure(error)

  async function retry() {
    await refetch().catch(() => {})
  }

  return {
    order: data?.orderByToken,
    isNotFound: !token || isMissing,
    errorMessage,
    retry,
  }
}
