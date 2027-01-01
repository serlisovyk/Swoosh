import { skipToken, useQuery } from '@apollo/client/react'
import { toApiFailure } from '@/shared/apollo'
import { toShownData } from '@/shared/utils'
import { LEAD_KINDS } from '../constants'
import type { GuestLeadsInput, LeadKind } from '../types'

export function useGuestLeadsQuery(
  kind: LeadKind,
  input: GuestLeadsInput,
  isGuest: boolean,
) {
  const { guestListDocument } = LEAD_KINDS[kind]

  const { data, previousData, loading, error, refetch } = useQuery(
    guestListDocument,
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
    leadsPage: shownData?.leads,
    isLoading: loading,
    errorMessage,
    retry,
  }
}
