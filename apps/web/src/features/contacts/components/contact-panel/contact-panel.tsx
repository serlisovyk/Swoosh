'use client'

import { useVisitFlag } from '@/shared/hooks'
import { ContactForm } from './contact-form'
import { ContactSent } from './contact-sent'

export function ContactPanel() {
  const [isSent, setIsSent] = useVisitFlag()

  if (isSent) return <ContactSent />

  return <ContactForm onSent={() => setIsSent(true)} />
}
