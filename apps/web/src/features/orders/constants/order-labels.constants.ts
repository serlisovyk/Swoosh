import { DeliveryMethod, PaymentMethod } from '@/shared/graphql/generated'

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  [PaymentMethod.CARD_ON_RECEIPT]: 'By card on receipt',
  [PaymentMethod.CASH]: 'In cash on receipt',
  [PaymentMethod.ONLINE]: 'Online by card',
}

export const DELIVERY_METHOD_LABELS: Record<DeliveryMethod, string> = {
  [DeliveryMethod.PICKUP]: 'Pickup',
  [DeliveryMethod.COURIER]: 'Courier',
}
