import type Stripe from 'stripe'
import type { OrderRow } from '@/modules/sales/orders'
import type { payments } from './payments.tables'
import type { STRIPE_REFUND_STATUS } from './payments.constants'

export type StripeRefundStatus =
  (typeof STRIPE_REFUND_STATUS)[keyof typeof STRIPE_REFUND_STATUS]

export type PaymentRow = typeof payments.$inferSelect

export type NewPaymentRow = typeof payments.$inferInsert

export type SavedSession = Pick<NewPaymentRow, 'sessionId' | 'url'>

export type PaymentOutcome = Pick<NewPaymentRow, 'status' | 'paymentIntentId'>

export interface ReservedPayment {
  payment: PaymentRow
  order: OrderRow
}

export type CheckoutSession = Pick<
  Stripe.Checkout.Session,
  | 'id'
  | 'url'
  | 'status'
  | 'payment_status'
  | 'payment_intent'
  | 'amount_total'
  | 'currency'
>

export type RefundAttempt = Pick<Stripe.Refund, 'amount' | 'status'>
