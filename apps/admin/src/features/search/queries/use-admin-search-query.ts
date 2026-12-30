import { skipToken, useQuery } from '@apollo/client/react'
import { AdminSearchDocument } from '@/shared/graphql/generated'

export function useAdminSearchQuery(text: string | undefined) {
  const { data, error, loading, refetch } = useQuery(
    AdminSearchDocument,
    text ? { fetchPolicy: 'network-only', variables: { text } } : skipToken,
  )

  async function retry() {
    await refetch().catch(() => {})
  }

  return { adminSearch: data?.adminSearch, error, isLoading: loading, retry }
}
