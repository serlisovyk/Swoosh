import { FULL_PRICE, PICKUP_ORDER } from './orders.constants'

export const WEBHOOK_SECRET = 'whsec_fake_for_tests'

export const WEBHOOK_PATH = '/payments/stripe/webhook'

export const COMPLETED = 'checkout.session.completed'

export const EXPIRED = 'checkout.session.expired'

export const OVERDUE_AGE = '121 minutes'

export const PAY_ORDER = `mutation ($input: PayOrderInput!) {
  payOrder(input: $input) { url }
}`

export const PAYMENT_STATUS_OF = `query ($input: OrderTokenInput!) {
  orderByToken(input: $input) { status paymentStatus }
}`

export const REFUND_ORDER = `mutation ($id: ID!) {
  refundOrder(id: $id) { status paymentStatus statusChangedBy { email } }
}`

export const REFUND_ORDER_WITH_INPUT = `mutation ($id: ID!, $input: RefundOrderInput) {
  refundOrder(id: $id, input: $input) { status paymentStatus }
}`

export const ONLINE_ORDER = {
  ...PICKUP_ORDER,
  paymentMethod: 'ONLINE',
  expectedTotal: FULL_PRICE,
}
