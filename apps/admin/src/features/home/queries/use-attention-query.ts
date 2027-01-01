import { useQuery } from '@apollo/client/react'
import { toApiFailure } from '@/shared/apollo'
import { AttentionDocument } from '@/shared/graphql/generated'

export function useAttentionQuery() {
  const { data, loading, error, refetch } = useQuery(AttentionDocument, {
    fetchPolicy: 'cache-and-network',
  })

  const shownData = error ? undefined : data
  const errorMessage = error && toApiFailure(error).message

  async function retry() {
    await refetch().catch(() => {})
  }

  return {
    attention: shownData?.attention,
    isLoading: loading,
    errorMessage,
    retry,
  }
}
