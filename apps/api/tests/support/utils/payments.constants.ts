export const WEBHOOK_SECRET = 'whsec_fake_for_tests'

export const WEBHOOK_PATH = '/payments/stripe/webhook'

export const PAY_ORDER = `mutation ($input: PayOrderInput!) {
  payOrder(input: $input) { url }
}`

export const PAYMENT_STATUS_OF = `query ($input: OrderTokenInput!) {
  orderByToken(input: $input) { status paymentStatus }
}`

export const REFUND_ORDER = `mutation ($id: ID!) {
  refundOrder(id: $id) { status paymentStatus statusChangedBy { email } }
}`
