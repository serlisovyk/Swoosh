import { useQuery } from '@apollo/client/react'
import { readRecordFailure } from '@/shared/record'
import { LEAD_KINDS } from '../constants'
import type { LeadViewProps } from '../types'

export function useLeadQuery({ kind, id }: LeadViewProps) {
  const { data, error, refetch } = useQuery(LEAD_KINDS[kind].document, {
    fetchPolicy: 'cache-and-network',
    variables: { id },
  })

  const { isNotFound, errorMessage } = readRecordFailure(error)

  async function retry() {
    await refetch().catch(() => {})
  }

  return {
    lead: error ? undefined : data?.lead,
    isNotFound,
    errorMessage,
    retry,
  }
}
