import { useState } from 'react'
import { flushSync } from 'react-dom'
import { useApolloClient } from '@apollo/client/react'
import { API_FAILURE_CODE } from '@swoosh/shared'
import { toast, useOpen } from '@swoosh/ui'
import { toApiFailure } from '@/shared/apollo'
import { focusNeighbour } from '@/shared/list'
import { useCancelStaffInvitationMutation } from '../queries'
import { toCancelButtonId } from '../utils'
import { GONE_INVITATION_MESSAGE, INVITE_BUTTON_ID } from '../constants'
import type { Invitation, InvitationActionParts } from '../types'

export function useInvitationRemoval({ rows, reload }: InvitationActionParts) {
  const client = useApolloClient()

  const { cancelStaffInvitation, isCancelling } =
    useCancelStaffInvitationMutation()

  const { isOpen, open, close } = useOpen()

  const [invitation, setInvitation] = useState<Invitation>()

  function ask(target: Invitation) {
    setInvitation(target)
    open()
  }

  function dismiss() {
    if (!isCancelling) close()
  }

  function leave(removed: Invitation) {
    flushSync(close)
    focusNeighbour(rows, removed.id, toCancelButtonId, INVITE_BUTTON_ID)

    client.cache.evict({ id: client.cache.identify(removed) })
    client.cache.gc()
  }

  async function remove() {
    if (!invitation || isCancelling) return

    try {
      await cancelStaffInvitation(invitation.id)
    } catch (error) {
      const { code, message } = toApiFailure(error)

      if (code !== API_FAILURE_CODE.NOT_FOUND) {
        toast.error(message)

        return
      }

      toast.error(GONE_INVITATION_MESSAGE)
      leave(invitation)
      await reload()

      return
    }

    toast.success('Invitation cancelled')
    leave(invitation)
  }

  return {
    isOpen,
    invitation,
    isCancelling,
    ask,
    dismiss,
    close,
    remove,
  }
}
