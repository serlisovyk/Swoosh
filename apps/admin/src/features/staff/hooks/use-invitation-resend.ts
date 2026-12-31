import { useRef } from 'react'
import { API_FAILURE_CODE } from '@swoosh/shared'
import { toast } from '@swoosh/ui'
import { toApiFailure } from '@/shared/apollo'
import { focusNeighbour } from '@/shared/list'
import { useResendStaffInvitationMutation } from '../queries'
import { toCancelButtonId } from '../utils'
import { GONE_INVITATION_MESSAGE, INVITE_BUTTON_ID } from '../constants'
import type { Invitation, InvitationActionParts } from '../types'

export function useInvitationResend({ rows, reload }: InvitationActionParts) {
  const { resendStaffInvitation } = useResendStaffInvitationMutation()
  const sentIds = useRef(new Set<string>())

  async function resend({ id, email }: Invitation) {
    if (sentIds.current.has(id)) return

    sentIds.current.add(id)

    try {
      await resendStaffInvitation(id)
    } catch (error) {
      const { code, message } = toApiFailure(error)

      if (code !== API_FAILURE_CODE.NOT_FOUND) {
        toast.error(message)

        return
      }

      toast.error(GONE_INVITATION_MESSAGE)
      focusNeighbour(rows, id, toCancelButtonId, INVITE_BUTTON_ID)
      await reload()

      return
    } finally {
      sentIds.current.delete(id)
    }

    toast.success(`Invitation sent to ${email}`)
  }

  return { resend }
}
