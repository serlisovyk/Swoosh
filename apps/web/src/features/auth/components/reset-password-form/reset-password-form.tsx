'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { Button, PasswordInput } from '@swoosh/ui'
import { ROUTES } from '@/shared/config'
import {
  Captcha,
  FormFailure,
  useCaptcha,
  useForm,
  type FormValues,
} from '@/shared/forms'
import { useResetPasswordMutation } from '../../queries'
import { checkResetPasswordForm } from '../../validation'
import {
  LINK_TOKEN_PARAMETER,
  PASSWORD_CHANGED,
  RESET_DEAD_LINK,
  RESET_PASSWORD_MESSAGES,
} from '../../constants'
import { PanelNotice } from '../panel-notice'
import styles from '../../styles/form.module.css'

export function ResetPasswordForm() {
  const { resetPassword } = useResetPasswordMutation()
  const { captchaRef, sendWithCaptcha } = useCaptcha()
  const router = useRouter()
  const searchParams = useSearchParams()

  const [isChanged, setIsChanged] = useState(false)
  const [isRefused, setIsRefused] = useState(false)

  const token = searchParams.get(LINK_TOKEN_PARAMETER) ?? ''

  const { formRef, formAction, isSending, fieldMessages, failureMessage } =
    useForm({
      messages: RESET_PASSWORD_MESSAGES,
      check: checkResetPasswordForm,
      send: sendValues,
    })

  async function sendValues(formValues: FormValues) {
    const { password = '' } = formValues

    const failure = await sendWithCaptcha((captchaToken) =>
      resetPassword({ token, password }, captchaToken),
    )

    if (failure) {
      setIsRefused(Boolean(failure.fields?.token))

      return failure
    }

    setIsChanged(true)
    router.replace(ROUTES.RESET_PASSWORD, { scroll: false })
  }

  if (isChanged) return <PanelNotice {...PASSWORD_CHANGED} />

  if (!token || isRefused) return <PanelNotice {...RESET_DEAD_LINK} />

  return (
    <form ref={formRef} action={formAction} className={styles.form} noValidate>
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
        placeholder="Repeat the password"
        required
        error={fieldMessages.repeatPassword}
      />
      <Captcha ref={captchaRef} />
      {failureMessage && <FormFailure>{failureMessage}</FormFailure>}
      <Button type="submit" icon="arrow-right" isLoading={isSending}>
        Change password
      </Button>
    </form>
  )
}
