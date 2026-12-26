'use client'

import { Button, Input, PasswordInput } from '@swoosh/ui'
import { FormFailure, useForm, type FormValues } from '@/shared/forms'
import { useSession } from '@/shared/session'
import { useRequestEmailChangeMutation } from '../../../queries'
import { checkEmailChangeForm } from '../../../validation'
import { EMAIL_CHANGE_MESSAGES } from '../../../constants'
import styles from '../../../styles/form.module.css'

export function EmailChangeForm() {
  const { user } = useSession()
  const { requestEmailChange } = useRequestEmailChangeMutation()

  const {
    formRef,
    formAction,
    isSending,
    values,
    fieldMessages,
    failureMessage,
  } = useForm({
    messages: EMAIL_CHANGE_MESSAGES,
    check: checkEmailChangeForm,
    send: sendValues,
  })

  function sendValues(formValues: FormValues) {
    const { email = '', currentPassword = '' } = formValues

    return requestEmailChange({ email: email.trim(), currentPassword })
  }

  if (!user) return

  return (
    <form
      ref={formRef}
      action={formAction}
      className={styles.form}
      aria-label="Change email"
      noValidate
    >
      <p className={styles.text}>Your email is {user.email}.</p>
      <Input
        label="New email"
        type="email"
        name="email"
        autoComplete="email"
        placeholder="Enter your new email"
        required
        defaultValue={values.email}
        error={fieldMessages.email}
      />
      <PasswordInput
        label="Current password"
        name="currentPassword"
        autoComplete="current-password"
        placeholder="Enter your password"
        required
        error={fieldMessages.currentPassword}
      />
      {failureMessage && <FormFailure>{failureMessage}</FormFailure>}
      <Button type="submit" icon="arrow-right" isLoading={isSending}>
        Change email
      </Button>
    </form>
  )
}
