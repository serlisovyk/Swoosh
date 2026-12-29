export const ORDER_STATUS_LABELS = {
  PROCESSING: 'Processing',
  SENT: 'Sent',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
} as const

export const ORDER_STATUS_LABELS_BY_DELIVERY = {
  PICKUP: { ...ORDER_STATUS_LABELS, SENT: 'Ready for pickup' },
  COURIER: ORDER_STATUS_LABELS,
} as const

export const DELIVERY_METHOD_LABELS = {
  PICKUP: 'Pickup',
  COURIER: 'Courier',
} as const

export const PAYMENT_METHOD_LABELS = {
  CARD_ON_RECEIPT: 'By card on receipt',
  CASH: 'In cash on receipt',
  ONLINE: 'Online by card',
} as const

export const PAYMENT_STATUS_LABELS = {
  UNPAID: 'Not paid',
  PAID: 'Paid',
  REFUNDING: 'Being refunded',
  REFUNDED: 'Refunded',
  REFUND_FAILED: 'Refund failed',
} as const
