'use client'

import { Form } from '@swoosh/forms'
import { useSession } from '@/shared/session'
import { useUpdateProfileMutation } from '../../../../queries'
import { PROFILE_FIELDS } from '../../../../constants'
import type { ProfileValues } from '../../../../types'

export function ProfileForm() {
  const { user } = useSession()
  const { updateProfile } = useUpdateProfileMutation()

  function save(values: ProfileValues) {
    const { name, phone } = values

    const input = { name: name.trim() || null, phone: phone || null }

    return updateProfile(input)
  }

  if (!user) return

  const presentValues = {
    name: user.name?.trim() ?? '',
    phone: user.phone ?? '',
  }

  return (
    <Form
      aria-label="Profile"
      fields={PROFILE_FIELDS}
      defaultValues={presentValues}
      submitLabel="Save"
      submitIcon="arrow-right"
      onSubmit={save}
    />
  )
}
