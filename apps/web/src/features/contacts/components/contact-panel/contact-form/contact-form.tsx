'use client'

import Link from 'next/link'
import { Button, Input, Textarea } from '@swoosh/ui'
import { ROUTES } from '@/shared/config'
import {
  Captcha,
  FormFailure,
  useCaptcha,
  useForm,
  type FormValues,
} from '@/shared/forms'
import { useCreateContactRequestMutation } from '../../../queries'
import { checkContactForm } from '../../../validation'
import { CONTACT_MESSAGES } from '../../../constants'
import type { ContactFormProps } from '../../../types'
import styles from './contact-form.module.css'

export function ContactForm({ onSent }: ContactFormProps) {
  const { createContactRequest } = useCreateContactRequestMutation()
  const { captchaRef, sendWithCaptcha } = useCaptcha()

  const {
    formRef,
    formAction,
    isSending,
    values,
    fieldMessages,
    failureMessage,
  } = useForm({
    messages: CONTACT_MESSAGES,
    check: checkContactForm,
    send: sendValues,
  })

  async function sendValues(formValues: FormValues) {
    const { name = '', email = '', message = '' } = formValues

    const failure = await sendWithCaptcha((captchaToken) =>
      createContactRequest({ name, email, message }, captchaToken),
    )

    if (!failure) onSent()

    return failure
  }

  return (
    <form ref={formRef} action={formAction} className={styles.form} noValidate>
      <Input
        label="Your name"
        name="name"
        variant="line"
        autoComplete="name"
        required
        defaultValue={values.name}
        error={fieldMessages.name}
      />
      <Input
        label="Your email"
        type="email"
        name="email"
        variant="line"
        autoComplete="email"
        required
        defaultValue={values.email}
        error={fieldMessages.email}
      />
      <Textarea
        label="Your message"
        name="message"
        variant="line"
        className={styles.wide}
        required
        defaultValue={values.message}
        error={fieldMessages.message}
      />
      <div className={styles.wide}>
        <Captcha ref={captchaRef} />
      </div>
      {failureMessage && (
        <div className={styles.wide}>
          <FormFailure>{failureMessage}</FormFailure>
        </div>
      )}
      <Button type="submit" className={styles.button} isLoading={isSending}>
        Send
      </Button>
      <p className={styles.privacy}>
        By pressing “Send” you agree to the{' '}
        <Link href={ROUTES.PRIVACY}>privacy policy</Link>
      </p>
    </form>
  )
}
