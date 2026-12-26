import type { OrderPageFieldsFragment } from '@/shared/graphql/generated'
import { PICKUP_ORDER } from './orders.constants'

export const PAYMENT_URL = 'https://checkout.stripe.test/c/pay/session'

export const PAYMENT_LINK_ANSWER = {
  data: { payOrder: { __typename: 'PaymentLink', url: PAYMENT_URL } },
}

export const UNPAID_ORDER: OrderPageFieldsFragment = {
  ...PICKUP_ORDER,
  paymentMethod: 'ONLINE',
  paymentStatus: 'UNPAID',
}
