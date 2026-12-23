import type { ReactElement } from 'react'
import type { Resend } from 'resend'

export interface Email {
  to: string
  replyTo?: string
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
  token: string
}

export interface WelcomeTemplateProps {
  name: string | null
  shopUrl: string
  confirmationUrl: string
}

export interface PasswordResetRecipient {
  to: string
  token: string
}

export interface PasswordResetTemplateProps {
  resetUrl: string
}

export interface ContactRequestDetails {
  name: string
  email: string
  message: string
}

export interface IndividualOrderDetails {
  name: string
  phone: string
  email: string
  message?: string | null
}
