import { eq, type SQL } from 'drizzle-orm'
import type Stripe from 'stripe'
import { FIELD_ERROR_CODE, SHOP_NAME, type FieldErrors } from '@swoosh/shared'
import { ValidationException } from '@/common/validation'
import {
  ORDER_STATUS,
  PAYMENT_METHOD,
  PAYMENT_STATUS,
  type OrderRow,
  type PaymentStatus,
} from '@/modules/sales/orders'
import { toSeconds } from '@/shared/utils'
import { payments } from './payments.tables'
import type { PayOrderInput } from './payments.input'
import {
  CANCEL_PATH,
  CARD_METHOD,
  PAYMENT_CURRENCY,
  PAYMENT_PAGE_LOCALE,
  PAYMENT_WAIT_MS,
  SUCCESS_PATH,
  STRIPE_REFUND_STATUS,
  CHECKOUT_MODE,
  PAYMENT_SESSION_STATUS,
} from './payments.constants'
import type {
  CheckoutSession,
  ReservedPayment,
  RefundAttempt,
  StripeRefundStatus,
} from './payments.types'

export function checkOrderProof({
  orderId,
  token,
  requestId,
}: PayOrderInput): void {
  const proofs = Object.entries({ orderId, token, requestId })
  const given = proofs.filter(([, value]) => value)

  if (given.length === 1) return

  const named = given.length > 0 ? given : proofs
  const code =
    given.length > 0 ? FIELD_ERROR_CODE.INVALID : FIELD_ERROR_CODE.REQUIRED

  const errors: FieldErrors = Object.fromEntries(
    named.map(([name]) => [name, code]),
  )

  throw new ValidationException(errors)
}

export function isOpenPayment(): SQL {
  return eq(payments.status, PAYMENT_SESSION_STATUS.OPEN)
}

export function isPayable({
  paymentMethod,
  status,
  paymentStatus,
}: OrderRow): boolean {
  return (
    paymentMethod === PAYMENT_METHOD.ONLINE &&
    status === ORDER_STATUS.PROCESSING &&
    paymentStatus === PAYMENT_STATUS.UNPAID
  )
}

export function isOverdue({ createdAt }: OrderRow): boolean {
  return createdAt.getTime() <= Date.now() - PAYMENT_WAIT_MS
}

export function isRefundable({ paymentStatus }: OrderRow): boolean {
  return (
    paymentStatus === PAYMENT_STATUS.PAID ||
    paymentStatus === PAYMENT_STATUS.REFUNDING ||
    paymentStatus === PAYMENT_STATUS.REFUND_FAILED
  )
}

export function toSessionRequest(
  { payment, order }: ReservedPayment,
  shopUrl: string,
): Stripe.Checkout.SessionCreateParams {
  const product = { name: `${SHOP_NAME} order #${order.number}` }

  const price = {
    currency: PAYMENT_CURRENCY,
    unit_amount: payment.amount,
    product_data: product,
  }

  return {
    mode: CHECKOUT_MODE,
    allowed_payment_method_types: [CARD_METHOD],
    adaptive_pricing: { enabled: false },
    locale: PAYMENT_PAGE_LOCALE,
    client_reference_id: order.id,
    customer_email: order.email,
    expires_at: toSeconds(payment.expiresAt.getTime()),
    line_items: [{ quantity: 1, price_data: price }],
    success_url: `${shopUrl}${SUCCESS_PATH}`,
    cancel_url: `${shopUrl}${CANCEL_PATH}`,
  }
}

export function toStripeAddress(
  apiUrl: string | undefined,
): Stripe.StripeConfig {
  if (!apiUrl) return {}

  const { protocol, hostname, port } = new URL(apiUrl)

  const isSecure = protocol === 'https:'
  const defaultPort = isSecure ? 443 : 80

  return {
    protocol: isSecure ? 'https' : 'http',
    host: hostname,
    port: port || defaultPort,
  }
}

export function toPaymentIntentId(
  intent: CheckoutSession['payment_intent'],
): string | null {
  if (!intent) return null

  if (typeof intent === 'string') return intent

  return intent.id
}

export function hasFailedRefund(refunds: readonly RefundAttempt[]): boolean {
  return refunds.some(
    ({ status }) =>
      status === STRIPE_REFUND_STATUS.FAILED ||
      status === STRIPE_REFUND_STATUS.CANCELED,
  )
}

export function toRefundStatus(
  refunds: readonly RefundAttempt[],
  amount: number,
  current: PaymentStatus | null,
): PaymentStatus | undefined {
  const succeeded = toSum(refunds, [STRIPE_REFUND_STATUS.SUCCEEDED])

  if (succeeded >= amount) return PAYMENT_STATUS.REFUNDED

  const promised = toPromisedSum(refunds)

  const isSettled =
    current === PAYMENT_STATUS.REFUNDED ||
    current === PAYMENT_STATUS.REFUND_FAILED

  if (promised >= amount) {
    if (isSettled) return

    return PAYMENT_STATUS.REFUNDING
  }

  const isAwaited =
    current === PAYMENT_STATUS.REFUNDING || current === PAYMENT_STATUS.REFUNDED

  if (isAwaited && hasFailedRefund(refunds)) return PAYMENT_STATUS.REFUND_FAILED

  return
}

export function toPromisedSum(refunds: readonly RefundAttempt[]): number {
  return toSum(refunds, [
    STRIPE_REFUND_STATUS.SUCCEEDED,
    STRIPE_REFUND_STATUS.PENDING,
    STRIPE_REFUND_STATUS.REQUIRES_ACTION,
  ])
}

function toSum(
  refunds: readonly RefundAttempt[],
  statuses: StripeRefundStatus[],
): number {
  return refunds
    .filter(({ status }) => statuses.some((known) => known === status))
    .reduce((sum, { amount }) => sum + amount, 0)
}
