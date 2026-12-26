'use client'

import { useLayoutEffect, useState } from 'react'
import { Button, Input } from '@swoosh/ui'
import {
  Captcha,
  FormFailure,
  useCaptcha,
  useForm,
  type FormValues,
} from '@/shared/forms'
import { useRequestPasswordResetMutation } from '../../queries'
import { checkForgotPasswordForm } from '../../validation'
import { FORGOT_PASSWORD_MESSAGES, RESET_LETTER_SENT } from '../../constants'
import { PanelNotice } from '../panel-notice'
import styles from '../../styles/form.module.css'

export function ForgotPasswordForm() {
  const { requestPasswordReset } = useRequestPasswordResetMutation()
  const { captchaRef, sendWithCaptcha } = useCaptcha()

  const [isSent, setIsSent] = useState(false)

  const {
    formRef,
    formAction,
    isSending,
    values,
    fieldMessages,
    failureMessage,
  } = useForm({
    messages: FORGOT_PASSWORD_MESSAGES,
    check: checkForgotPasswordForm,
    send: sendValues,
  })

  useLayoutEffect(() => () => setIsSent(false), [])

  async function sendValues(formValues: FormValues) {
    const { email = '' } = formValues

    const failure = await sendWithCaptcha((captchaToken) =>
      requestPasswordReset({ email }, captchaToken),
    )

    if (!failure) setIsSent(true)

    return failure
  }

  if (isSent) return <PanelNotice {...RESET_LETTER_SENT} />

  return (
    <form ref={formRef} action={formAction} className={styles.form} noValidate>
      <p className={styles.intro}>
        <strong>Forgot your password?</strong> Enter your email and we will send
        you a link to set a new one.
      </p>
      <Input
        label="Email"
        type="email"
        name="email"
        autoComplete="username"
        placeholder="Enter your email"
        required
        defaultValue={values.email}
        error={fieldMessages.email}
      />
      <Captcha ref={captchaRef} />
      {failureMessage && <FormFailure>{failureMessage}</FormFailure>}
      <Button type="submit" icon="arrow-right" isLoading={isSending}>
        Reset password
      </Button>
    </form>
  )
}
