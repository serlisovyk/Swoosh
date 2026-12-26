import { FIELD_ERROR_CODE } from '@swoosh/shared'
import { API_FAILURE_CODE, type ApiFailure } from '@/shared/apollo'
import { DeliveryMethod, PaymentMethod } from '@/shared/graphql/generated'

export const ORDER_PARAMETER = 'order'

export const TOTAL_CHANGED_MESSAGE =
  'The total of your order has changed. Check it and place the order again.'

export const SKELETON_BOX_KEYS = ['first', 'second', 'third']

export const NAME_WORD_GAP = /\s+/

export const MISSING_ORDER_CODES: string[] = [
  API_FAILURE_CODE.NOT_FOUND,
  API_FAILURE_CODE.VALIDATION_FAILED,
]

export const CART_UPDATED_FAILURE: ApiFailure = {
  code: API_FAILURE_CODE.CONFLICT,
  message:
    'Your cart was still being updated. Check it and place the order again.',
}

export const CART_REFUSAL_MESSAGES: Partial<Record<string, string>> = {
  [FIELD_ERROR_CODE.UNAVAILABLE]:
    'Some items can no longer be bought as they are. Check your order and place it again.',
  [FIELD_ERROR_CODE.REQUIRED]:
    'Your cart is empty. Check it and place the order again.',
}

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  [PaymentMethod.CARD_ON_RECEIPT]: 'By card on receipt',
  [PaymentMethod.CASH]: 'In cash on receipt',
  [PaymentMethod.ONLINE]: 'Online by card',
}

export const PAYMENT_CHOICES = [
  PaymentMethod.CARD_ON_RECEIPT,
  PaymentMethod.CASH,
].map((value) => ({ value, label: PAYMENT_METHOD_LABELS[value] }))

export const DELIVERY_METHOD_LABELS: Record<DeliveryMethod, string> = {
  [DeliveryMethod.PICKUP]: 'Pickup',
  [DeliveryMethod.COURIER]: 'Courier',
}
