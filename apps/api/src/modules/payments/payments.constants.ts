import { minutes } from '@nestjs/throttler'
import type { Stripe } from 'stripe'
import { PAYMENT_WAIT_HOURS } from '@swoosh/shared'
import type { Listed } from './payments.types'

export const PAYMENT_SESSION_STATUS = {
  OPEN: 'OPEN',
  EXPIRED: 'EXPIRED',
  PAID: 'PAID',
  REJECTED: 'REJECTED',
} as const

export const PAYMENT_CURRENCY = 'usd'

export const PAYMENT_PAGE_LOCALE = 'en'

export const CARD_METHOD = 'card'

export const SESSION_LIFETIME_MS = 3_600_000

export const MIN_SESSION_LIFETIME_MS = 1_860_000

export const PAYMENT_WAIT_MS = PAYMENT_WAIT_HOURS * 3_600_000

export const CHECK_PAYMENTS_JOB = 'check-payments'

export const CHECK_PAYMENTS_CRON = '*/5 * * * *'

export const CHECK_AFTER_MS = 300_000

export const CHECK_LIMIT = 20

export const SUCCESS_PATH = '/payment/success'

export const CANCEL_PATH = '/payment/cancelled'

export const PAY_ORDER_LIMIT = { limit: 10, ttl: minutes(1) }

export const STRIPE_OPTIONS = { maxNetworkRetries: 2, timeout: 10_000 }

export const SIGNATURE_HEADER = 'stripe-signature'

export const REFUND_LIST_LIMIT = 100

export const KEY_IN_USE_CODE = 'idempotency_key_in_use'

export const MISSING_RESOURCE_CODE = 'resource_missing'

export const REFUND_JOB = 'refund-payment'

export const NOT_PAYABLE_MESSAGE = 'The order can not be paid now'

export const NOT_REFUNDABLE_MESSAGE = 'The order has no payment to return'

export const NOT_SET_UP_MESSAGE = 'Online payment is not set up'

export const INVALID_SIGNATURE_MESSAGE = 'Invalid signature'

export const PAYMENT_NOT_INSERTED_MESSAGE = 'No payment was inserted'

export const NO_SESSION_URL_MESSAGE = 'Stripe gave a session without a page'

export const UNCANCELLED_ORDER_MESSAGE = 'An unpaid order was not cancelled'

export const UNCHECKED_PAYMENT_MESSAGE = 'A payment was not checked'

export const MISSING_SESSION_MESSAGE =
  'Stripe no longer knows the page of a payment'

export const UNKNOWN_SESSION_MESSAGE = 'A payment came for an unknown session'

export const FAILED_REJECTED_REFUND_MESSAGE =
  'The return of rejected money failed: use the dashboard of Stripe'

export const REJECTED_PAYMENT_MESSAGE =
  'A payment that the order does not take is returned'

export const CHECKOUT_MODE =
  'payment' satisfies Listed<Stripe.Checkout.SessionCreateParams.Mode>

export const STRIPE_EVENT = {
  SESSION_COMPLETED: 'checkout.session.completed',
  SESSION_EXPIRED: 'checkout.session.expired',
  REFUND_CREATED: 'refund.created',
  REFUND_UPDATED: 'refund.updated',
  REFUND_FAILED: 'refund.failed',
} as const satisfies Record<string, Stripe.Event.Type>

export const STRIPE_PAYMENT_STATUS = { PAID: 'paid' } as const satisfies Record<
  string,
  Listed<Stripe.Checkout.Session.PaymentStatus>
>

export const STRIPE_SESSION_STATUS = { OPEN: 'open' } as const satisfies Record<
  string,
  Listed<Stripe.Checkout.Session.Status>
>

export const STRIPE_REFUND_STATUS = {
  SUCCEEDED: 'succeeded',
  PENDING: 'pending',
  REQUIRES_ACTION: 'requires_action',
  FAILED: 'failed',
  CANCELED: 'canceled',
} as const
