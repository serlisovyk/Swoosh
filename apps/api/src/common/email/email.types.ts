import type { ReactElement } from 'react'
import type {
  ORDER_ACCOUNT,
  PAYMENT_LETTER,
  STAFF_ROLE_WORDS,
} from './email.constants'

export type OrderAccount = (typeof ORDER_ACCOUNT)[keyof typeof ORDER_ACCOUNT]

export type PaymentLetter = (typeof PAYMENT_LETTER)[keyof typeof PAYMENT_LETTER]

export type StaffLetterRole = keyof typeof STAFF_ROLE_WORDS

export interface Email {
  to: string
  replyTo?: string
  subject: string
  content: ReactElement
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

export interface EmailChangeRecipient {
  to: string
  token: string
}

export interface EmailChangeTemplateProps {
  confirmationUrl: string
}

export interface EmailChangedRecipient {
  to: string
}

export interface EmailChangedTemplateProps {
  shopUrl: string
}

export interface PasswordResetRecipient {
  to: string
  token: string
}

export interface PasswordResetTemplateProps {
  resetUrl: string
}

export interface StaffInvitationRecipient {
  to: string
  role: StaffLetterRole
  token: string
}

export interface StaffInvitationTemplateProps {
  invitationUrl: string
  role: StaffLetterRole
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

export interface OrderDetailsLine {
  name: string
  color: string
  size: number
  price: number
  quantity: number
  sum: number
}

export interface OrderDetailsShop {
  name: string
  address: string
}

export interface OrderDetails {
  number: number
  createdAt: string
  items: OrderDetailsLine[]
  subtotal: number
  discount: number
  promoCode: string | null
  promoDiscount: number
  deliveryPrice: number
  total: number
  delivery: string
  payment: string
  shop: OrderDetailsShop | null
  isPaymentDue: boolean
  account?: OrderAccount
}

export interface OrderRecipient extends OrderDetails {
  to: string
  token: string
}

export interface LetterShop {
  name: string
  address: string
  openingHours: string | null
}

export interface OrderStatusDetails {
  number: number
  status: string
  isPaymentOverdue: boolean
  reason: string | null
  shop: LetterShop | undefined
}

export interface OrderStatusRecipient extends OrderStatusDetails {
  to: string
  token: string
}

export interface OrderStatusTemplateProps extends OrderStatusDetails {
  orderUrl: string
  shopUrl: string
}

export interface OrderPaymentDetails {
  number: number
  total: number
  event: PaymentLetter
}

export interface OrderPaymentRecipient extends OrderPaymentDetails {
  to: string
  token: string
}

export interface OrderPaymentTemplateProps extends OrderPaymentDetails {
  orderUrl: string
  shopUrl: string
}

export interface OrderTemplateProps extends OrderDetails {
  orderUrl: string
  shopUrl: string
}
