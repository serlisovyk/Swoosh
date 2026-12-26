'use client'

import { Button, PasswordInput } from '@swoosh/ui'
import { FormFailure, useForm, type FormValues } from '@/shared/forms'
import { useChangePasswordMutation } from '../../../queries'
import { checkPasswordChangeForm } from '../../../validation'
import { PASSWORD_CHANGE_MESSAGES } from '../../../constants'
import styles from '../../../styles/form.module.css'

export function PasswordForm() {
  const { changePassword } = useChangePasswordMutation()

  const { formRef, formAction, isSending, fieldMessages, failureMessage } =
    useForm({
      messages: PASSWORD_CHANGE_MESSAGES,
      check: checkPasswordChangeForm,
      send: sendValues,
    })

  function sendValues(formValues: FormValues) {
    const { currentPassword = '', password = '' } = formValues

    return changePassword({ currentPassword, password })
  }

  return (
    <form
      ref={formRef}
      action={formAction}
      className={styles.form}
      aria-label="Change password"
      noValidate
    >
      <PasswordInput
        label="Current password"
        name="currentPassword"
        autoComplete="current-password"
        placeholder="Enter your current password"
        required
        error={fieldMessages.currentPassword}
      />
      <PasswordInput
        label="New password"
        name="password"
        autoComplete="new-password"
        placeholder="Come up with a password"
        required
        error={fieldMessages.password}
      />
      <PasswordInput
        label="New password again"
        name="repeatPassword"
        autoComplete="new-password"
        placeholder="Repeat the new password"
        required
        error={fieldMessages.repeatPassword}
      />
      {failureMessage && <FormFailure>{failureMessage}</FormFailure>}
      <Button type="submit" icon="arrow-right" isLoading={isSending}>
        Change password
      </Button>
    </form>
  )
}
