import { useState } from 'react'
import { API_FAILURE_CODE } from '@swoosh/shared'
import { toast } from '@swoosh/ui'
import { toApiFailure } from '@/shared/apollo'
import type { RequestStatus } from '@/shared/graphql/generated'
import { useChangeLeadStatusMutation } from '../queries'
import { LEAD_KINDS } from '../constants'
import type { LeadStatusProps } from '../types'

export function useLeadStatus({ kind, lead, onGone }: LeadStatusProps) {
  const { changeLeadStatus } = useChangeLeadStatusMutation({
    kind,
    id: lead.id,
  })

  const [sentStatus, setSentStatus] = useState<RequestStatus>()

  const { noun } = LEAD_KINDS[kind]
  const shownStatus = sentStatus ?? lead.status

  async function change(status: RequestStatus) {
    if (sentStatus) return

    setSentStatus(status)

    try {
      await changeLeadStatus(status)
      toast.success('The status is saved')
    } catch (error) {
      const { code, message } = toApiFailure(error)

      if (code === API_FAILURE_CODE.NOT_FOUND) {
        toast.error(`The ${noun} has been deleted meanwhile`)
        await onGone()
      } else {
        toast.error(message)
      }
    }

    setSentStatus(undefined)
  }

  return { shownStatus, change }
}
