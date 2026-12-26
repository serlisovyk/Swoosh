'use client'

import Link from 'next/link'
import { Button, Checkbox, Input, PasswordInput, PhoneInput } from '@swoosh/ui'
import { ROUTES } from '@/shared/config'
import {
  Captcha,
  FormFailure,
  useCaptcha,
  useForm,
  type FormValues,
} from '@/shared/forms'
import { useRegisterMutation } from '../../queries'
import { checkRegisterForm } from '../../validation'
import { REGISTER_MESSAGES } from '../../constants'
import styles from '../../styles/form.module.css'

export function RegisterForm() {
  const { register } = useRegisterMutation()
  const { captchaRef, sendWithCaptcha } = useCaptcha()

  const {
    formRef,
    formAction,
    isSending,
    values,
    fieldMessages,
    failureMessage,
  } = useForm({
    messages: REGISTER_MESSAGES,
    check: checkRegisterForm,
    send: sendValues,
  })

  function sendValues(formValues: FormValues) {
    const { email = '', password = '', name = '', phone = '' } = formValues

    const input = {
      email,
      password,
      name: name.trim() || null,
      phone: phone || null,
    }

    return sendWithCaptcha((captchaToken) => register(input, captchaToken))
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
      <Input
        label="Name"
        name="name"
        autoComplete="name"
        placeholder="Your full name"
        defaultValue={values.name}
        error={fieldMessages.name}
      />
      <PhoneInput
        label="Phone"
        name="phone"
        placeholder="Digits only"
        defaultValue={values.phone}
        error={fieldMessages.phone}
      />
      <PasswordInput
        label="Password"
        name="password"
        autoComplete="new-password"
        placeholder="Come up with a password"
        required
        error={fieldMessages.password}
      />
      <PasswordInput
        label="Password again"
        name="repeatPassword"
        autoComplete="new-password"
        placeholder="Repeat the password"
        required
        error={fieldMessages.repeatPassword}
      />
      <Checkbox
        label={
          <>
            I agree to the processing of my personal data as the{' '}
            <Link href={ROUTES.PRIVACY}>privacy policy</Link> describes
          </>
        }
        name="consent"
        required
        defaultChecked={values.consent === 'on'}
        error={fieldMessages.consent}
      />
      <Captcha ref={captchaRef} />
      {failureMessage && <FormFailure>{failureMessage}</FormFailure>}
      <Button type="submit" icon="arrow-right" isLoading={isSending}>
        Create account
      </Button>
    </form>
  )
}
