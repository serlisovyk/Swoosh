import { useMutation } from '@apollo/client/react'
import type { RequestStatus } from '@/shared/graphql/generated'
import { LEAD_KINDS } from '../constants'
import type { LeadViewProps } from '../types'

export function useChangeLeadStatusMutation({ kind, id }: LeadViewProps) {
  const [sendStatus] = useMutation(LEAD_KINDS[kind].statusDocument)

  async function changeLeadStatus(status: RequestStatus) {
    await sendStatus({ variables: { id, input: { status } } })
  }

  return { changeLeadStatus }
}
