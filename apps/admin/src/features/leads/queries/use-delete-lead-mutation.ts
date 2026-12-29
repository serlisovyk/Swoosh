import { useMutation } from '@apollo/client/react'
import { LEAD_KINDS } from '../constants'
import type { LeadViewProps } from '../types'

export function useDeleteLeadMutation({ kind, id }: LeadViewProps) {
  const [sendRemoval] = useMutation(LEAD_KINDS[kind].removalDocument)

  async function deleteLead() {
    await sendRemoval({ variables: { id } })
  }

  return { deleteLead }
}
