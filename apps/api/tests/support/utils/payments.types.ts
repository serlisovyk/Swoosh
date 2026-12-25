import type Stripe from 'stripe'
import type { CheckoutSession, RefundAttempt } from '@/modules/sales/payments'

export interface FakeSession extends CheckoutSession {
  url: string
  payment_intent: string
  amount_total: number
}

export interface FakeRefund extends RefundAttempt {
  payment_intent: string
}

export interface FakeStripe {
  requests: Stripe.Checkout.SessionCreateParams[]
  sessions: FakeSession[]
  refunds: Map<string, FakeRefund[]>
  created: FakeRefund[]
  nextRefundStatus: string
}

export interface NotificationChanges {
  secret?: string
  timestamp?: number
  signature?: string
}

export interface PlacedOrder {
  id: string
  number: number
  token: string
  requestId: string
}

export interface PaidOrder extends PlacedOrder {
  session: FakeSession
}
