import { skipToken, useQuery } from '@apollo/client/react'
import { GuestOrderDocument } from '@/shared/graphql/generated'
import { readRecordFailure } from '@/shared/record'

export function useGuestOrderQuery(id: string, isGuest: boolean) {
  const { data, error, refetch } = useQuery(
    GuestOrderDocument,
    isGuest
      ? { fetchPolicy: 'cache-and-network', variables: { id } }
      : skipToken,
  )

  const { isNotFound, errorMessage } = readRecordFailure(error)

  async function retry() {
    await refetch().catch(() => {})
  }

  return {
    order: error ? undefined : data?.guestOrder,
    isNotFound,
    errorMessage,
    retry,
  }
}
