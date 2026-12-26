'use client'

import Link from 'next/link'
import { Button, Input, PasswordInput } from '@swoosh/ui'
import { ROUTES } from '@/shared/config'
import {
  Captcha,
  FormFailure,
  useCaptcha,
  useForm,
  type FormValues,
} from '@/shared/forms'
import { useLoginMutation } from '../../queries'
import { checkLoginForm } from '../../validation'
import { LOGIN_MESSAGES } from '../../constants'
import styles from '../../styles/form.module.css'

export function LoginForm() {
  const { login } = useLoginMutation()
  const { captchaRef, sendWithCaptcha } = useCaptcha()

  const {
    formRef,
    formAction,
    isSending,
    values,
    fieldMessages,
    failureMessage,
  } = useForm({
    messages: LOGIN_MESSAGES,
    check: checkLoginForm,
    send: sendValues,
  })

  function sendValues(formValues: FormValues) {
    const { email = '', password = '' } = formValues

    return sendWithCaptcha((captchaToken) =>
      login({ email, password }, captchaToken),
    )
  }

  return (
    <form ref={formRef} action={formAction} className={styles.form} noValidate>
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
      <PasswordInput
        label="Password"
        name="password"
        autoComplete="current-password"
        placeholder="Enter your password"
        required
        error={fieldMessages.password}
      />
      <Link href={ROUTES.FORGOT_PASSWORD} className={styles.recoveryLink}>
        Forgot password?
      </Link>
      <Captcha ref={captchaRef} />
      {failureMessage && <FormFailure>{failureMessage}</FormFailure>}
      <Button type="submit" icon="arrow-right" isLoading={isSending}>
        Sign in to account
      </Button>
    </form>
  )
}
