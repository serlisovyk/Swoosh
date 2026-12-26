'use client'

import { Form } from '@swoosh/forms'
import { readPublicEnv } from '@/shared/config'
import type { ContactRequestInput } from '@/shared/graphql/generated'
import { useCreateContactRequestMutation } from '../../../queries'
import { CONTACT_FIELDS } from '../../../constants'
import type { ContactFormProps } from '../../../types'
import styles from '../../../styles/contact-form.module.css'

export function ContactForm({ onSent }: ContactFormProps) {
  const { createContactRequest } = useCreateContactRequestMutation()
  const { turnstileSiteKey } = readPublicEnv()

  async function send(input: ContactRequestInput, captchaToken: string) {
    const failure = await createContactRequest(input, captchaToken)

    if (!failure) onSent()

    return failure
  }

  return (
    <Form
      className={styles.form}
      fields={CONTACT_FIELDS}
      captchaSiteKey={turnstileSiteKey}
      submitLabel="Send"
      submitClassName={styles.button}
      onSubmit={send}
    />
  )
}
