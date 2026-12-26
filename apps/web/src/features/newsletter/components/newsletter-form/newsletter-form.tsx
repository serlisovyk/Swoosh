'use client'

import { useState } from 'react'
import { Form } from '@swoosh/forms'
import type { NewsletterSubscriptionInput } from '@/shared/graphql/generated'
import { useSubscribeToNewsletterMutation } from '../../queries'
import { NEWSLETTER_FIELDS } from '../../constants'
import styles from '../../styles/newsletter-form.module.css'

export function NewsletterForm() {
  const { subscribeToNewsletter } = useSubscribeToNewsletterMutation()

  const [isSubscribed, setIsSubscribed] = useState(false)

  async function subscribe(input: NewsletterSubscriptionInput) {
    const failure = await subscribeToNewsletter(input)

    if (!failure) setIsSubscribed(true)

    return failure
  }

  if (isSubscribed) {
    return <output className={styles.thanks}>Thank you for subscribing!</output>
  }

  return (
    <Form
      className={styles.form}
      fields={NEWSLETTER_FIELDS}
      submitLabel="Subscribe"
      submitClassName={styles.button}
      onSubmit={subscribe}
    />
  )
}
