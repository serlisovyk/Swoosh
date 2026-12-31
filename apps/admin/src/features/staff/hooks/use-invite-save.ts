import { useState } from 'react'
import { FIELD_ERROR_CODE } from '@swoosh/shared'
import { toast } from '@swoosh/ui'
import { toApiFailure } from '@/shared/apollo'
import { useInviteStaffMemberMutation } from '../queries'
import type { InviteSaveParts, InviteValues } from '../types'

export function useInviteSave({ reload, onSaved }: InviteSaveParts) {
  const { inviteStaffMember, isInviting } = useInviteStaffMemberMutation()

  const [takenEmail, setTakenEmail] = useState<string>()

  async function save(values: InviteValues) {
    setTakenEmail(undefined)

    try {
      const invitation = await inviteStaffMember(values)

      await reload()
      toast.success(`Invitation sent to ${invitation?.email}`)
      onSaved()
    } catch (error) {
      const failure = toApiFailure(error)

      if (failure.fields?.email === FIELD_ERROR_CODE.TAKEN) {
        setTakenEmail(values.email)
      }

      return failure
    }
  }

  function forget() {
    setTakenEmail(undefined)
  }

  return { save, forget, takenEmail, isSaving: isInviting }
}
