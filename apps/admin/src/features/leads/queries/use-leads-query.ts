import { skipToken, useQuery } from '@apollo/client/react'
import { toApiFailure } from '@/shared/apollo'
import { LEAD_KINDS } from '../constants'
import type { LeadKind, LeadsInput } from '../types'

export function useLeadsQuery(
  kind: LeadKind,
  input: LeadsInput,
  isStaff: boolean,
) {
  const { listDocument } = LEAD_KINDS[kind]

  const { data, previousData, loading, error, refetch } = useQuery(
    listDocument,
    isStaff
      ? { fetchPolicy: 'cache-and-network', variables: { input } }
      : skipToken,
  )

  const shownData = error ? undefined : (data ?? previousData)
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
