import { skipToken, useQuery } from '@apollo/client/react'
import { toApiFailure } from '@/shared/apollo'
import {
  PromoCodesDocument,
  type PromoCodesInput,
} from '@/shared/graphql/generated'
import { toShownData } from '@/shared/utils'

export function usePromoCodesQuery(input: PromoCodesInput, isStaff: boolean) {
  const { data, previousData, loading, error, refetch } = useQuery(
    PromoCodesDocument,
    isStaff
      ? { fetchPolicy: 'cache-and-network', variables: { input } }
      : skipToken,
  )

  const shownData = toShownData(data, previousData, error)
  const errorMessage = error && toApiFailure(error).message

  async function reload() {
    await refetch().catch(() => undefined)
  }

  return {
    promoCodesPage: shownData?.promoCodes,
    isLoading: loading,
    errorMessage,
    reload,
  }
}
