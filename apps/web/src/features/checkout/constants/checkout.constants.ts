import { API_FAILURE_CODE } from '@/shared/apollo'
import { DeliveryMethod, PaymentMethod } from '@/shared/graphql/generated'

export const ORDER_PARAMETER = 'order'

export const MISSING_ORDER_CODES: string[] = [
  API_FAILURE_CODE.NOT_FOUND,
  API_FAILURE_CODE.VALIDATION_FAILED,
]

export const SKELETON_BOX_KEYS = ['first', 'second', 'third']

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  [PaymentMethod.CARD_ON_RECEIPT]: 'By card on receipt',
  [PaymentMethod.CASH]: 'In cash on receipt',
  [PaymentMethod.ONLINE]: 'Online by card',
}

export const DELIVERY_METHOD_LABELS: Record<DeliveryMethod, string> = {
  [DeliveryMethod.PICKUP]: 'Pickup',
  [DeliveryMethod.COURIER]: 'Courier',
}
