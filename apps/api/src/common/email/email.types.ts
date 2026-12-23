import type { ReactElement } from 'react'
import type { Resend } from 'resend'

export interface Email {
  to: string
  subject: string
  content: ReactElement
}

export interface ResendSender {
  client: Resend
  from: string
}

export interface WelcomeRecipient {
  to: string
  name: string | null
}

export interface WelcomeTemplateProps {
  name: string | null
  shopUrl: string
}

export interface PasswordResetRecipient {
  to: string
  token: string
}

export interface PasswordResetTemplateProps {
  resetUrl: string
}
