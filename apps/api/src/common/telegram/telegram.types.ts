import type { PaymentLetter } from '@/common/email'

export interface OrderMessage {
  number: number
  total: number
  delivery: string
  hasNewAccount: boolean
}

export interface OrderPaymentMessage {
  number: number
  total: number
  event: PaymentLetter
}

export interface ReviewMessage {
  productName: string
  rating: number
}
