import { skipToken, useQuery } from '@apollo/client/react'
import { toApiFailure } from '@/shared/apollo'
import {
  GuestOrdersDocument,
  type GuestOrdersInput,
} from '@/shared/graphql/generated'
import { toShownData } from '@/shared/utils'

export function useGuestOrdersQuery(input: GuestOrdersInput, isGuest: boolean) {
  const { data, previousData, loading, error, refetch } = useQuery(
    GuestOrdersDocument,
    isGuest
      ? { fetchPolicy: 'cache-and-network', variables: { input } }
      : skipToken,
  )

  const shownData = toShownData(data, previousData, error)
  const errorMessage = error && toApiFailure(error).message

  async function retry() {
    await refetch().catch(() => {})
  }

  return {
    ordersPage: shownData?.guestOrders,
    isLoading: loading,
    errorMessage,
    retry,
  }
}
