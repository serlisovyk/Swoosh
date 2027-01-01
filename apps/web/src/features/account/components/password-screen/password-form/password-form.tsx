'use client'

import { Form } from '@swoosh/forms'
import { useChangePasswordMutation } from '../../../queries'
import { PASSWORD_CHANGE_FIELDS } from '../../../constants'
import type { PasswordChangeValues } from '../../../types'

export function PasswordForm() {
  const { changePassword } = useChangePasswordMutation()

  function handleChangePassword(values: PasswordChangeValues) {
    const { currentPassword, password } = values

    return changePassword({ currentPassword, password })
  }

  return (
    <Form
      aria-label="Change password"
      fields={PASSWORD_CHANGE_FIELDS}
      submitLabel="Change password"
      submitIcon="arrow-right"
      onSubmit={handleChangePassword}
    />
  )
}
