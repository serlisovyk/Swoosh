'use client'

import { ThankYouCard } from '@/shared/components'
import { useVisitFlag } from '@/shared/hooks'
import { ContactForm } from './contact-form'

export function ContactPanel() {
  const [isSent, setIsSent] = useVisitFlag()

  if (isSent) {
    return (
      <ThankYouCard text="We have received your message and will answer it by email soon." />
    )
  }

  return <ContactForm onSent={() => setIsSent(true)} />
}
