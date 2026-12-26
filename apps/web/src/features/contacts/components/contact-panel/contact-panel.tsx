'use client'

import { useLayoutEffect, useState } from 'react'
import { ContactForm } from './contact-form'
import { ContactSent } from './contact-sent'

export function ContactPanel() {
  const [isSent, setIsSent] = useState(false)

  useLayoutEffect(() => () => setIsSent(false), [])

  if (isSent) return <ContactSent />

  return <ContactForm onSent={() => setIsSent(true)} />
}
