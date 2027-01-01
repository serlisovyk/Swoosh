'use client'

import { Form } from '@swoosh/forms'
import type { ContactRequestInput } from '@/shared/graphql/generated'
import { useCreateContactRequestMutation } from '../../../queries'
import { CONTACT_FIELDS } from '../../../constants'
import type { ContactFormProps } from '../../../types'
import styles from '../../../styles/contact-form.module.css'

export function ContactForm({ onSent }: ContactFormProps) {
  const { createContactRequest } = useCreateContactRequestMutation()

  async function handleSend(input: ContactRequestInput) {
    const failure = await createContactRequest(input)

    if (!failure) onSent()

    return failure
  }

  return (
    <Form
      className={styles.form}
      fields={CONTACT_FIELDS}
      submitLabel="Send"
      submitClassName={styles.button}
      onSubmit={handleSend}
    />
  )
}
