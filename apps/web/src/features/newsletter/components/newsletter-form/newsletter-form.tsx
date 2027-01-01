'use client'

import { useState } from 'react'
import { Form } from '@swoosh/forms'
import type { NewsletterSubscriptionInput } from '@/shared/graphql/generated'
import { useSubscribeToNewsletterMutation } from '../../queries'
import { NEWSLETTER_LOOKS } from '../../constants'
import type { NewsletterFormProps } from '../../types'
import styles from '../../styles/newsletter-form.module.css'

export function NewsletterForm({ isLight = false }: NewsletterFormProps) {
  const { subscribeToNewsletter } = useSubscribeToNewsletterMutation()

  const [isSubscribed, setIsSubscribed] = useState(false)

  const look = isLight ? NEWSLETTER_LOOKS.LIGHT : NEWSLETTER_LOOKS.DARK

  async function handleSubscribe(input: NewsletterSubscriptionInput) {
    const failure = await subscribeToNewsletter(input)

    if (!failure) setIsSubscribed(true)

    return failure
  }

  if (isSubscribed) {
    return <output className={styles.thanks}>Thank you for subscribing!</output>
  }

  return (
    <Form
      className={look.className}
      fields={look.fields}
      submitLabel="Subscribe"
      submitClassName={look.submitClassName}
      onSubmit={handleSubscribe}
    />
  )
}
