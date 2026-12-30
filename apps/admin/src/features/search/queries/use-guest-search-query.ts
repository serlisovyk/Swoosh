import { skipToken, useQuery } from '@apollo/client/react'
import { GuestSearchDocument } from '@/shared/graphql/generated'

export function useGuestSearchQuery(text: string | undefined) {
  const { data, error, loading, refetch } = useQuery(
    GuestSearchDocument,
    text ? { fetchPolicy: 'network-only', variables: { text } } : skipToken,
  )

  async function retry() {
    await refetch().catch(() => {})
  }

  return { guestSearch: data?.guestSearch, error, isLoading: loading, retry }
}
