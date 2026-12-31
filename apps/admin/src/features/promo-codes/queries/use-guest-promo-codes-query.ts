import { skipToken, useQuery } from '@apollo/client/react'
import { toApiFailure } from '@/shared/apollo'
import {
  GuestPromoCodesDocument,
  type PromoCodesInput,
} from '@/shared/graphql/generated'

export function useGuestPromoCodesQuery(
  input: PromoCodesInput,
  isGuest: boolean,
) {
  const { data, previousData, loading, error, refetch } = useQuery(
    GuestPromoCodesDocument,
    isGuest
      ? { fetchPolicy: 'cache-and-network', variables: { input } }
      : skipToken,
  )

  const shownData = error ? undefined : (data ?? previousData)
  const errorMessage = error && toApiFailure(error).message

  async function reload() {
    await refetch().catch(() => undefined)
  }

  return {
    promoCodesPage: shownData?.guestPromoCodes,
    isLoading: loading,
    errorMessage,
    reload,
  }
}
