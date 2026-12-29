import { API_FAILURE_CODE, type ApiFailureCode } from '@swoosh/shared'
import { OrderStatus, PaymentStatus } from '@/shared/graphql/generated'

export const ORDER_ACTION = {
  COMPLETE: 'COMPLETE',
  CANCEL: 'CANCEL',
  REFUND: 'REFUND',
} as const

export const ORDER_ACTION_STATUSES = {
  [ORDER_ACTION.COMPLETE]: OrderStatus.COMPLETED,
  [ORDER_ACTION.CANCEL]: OrderStatus.CANCELLED,
}

export const ORDER_ACTION_TEXTS = {
  [ORDER_ACTION.COMPLETE]: {
    label: 'Complete',
    confirmLabel: 'Complete order',
    done: 'The order is completed',
  },
  [ORDER_ACTION.CANCEL]: {
    label: 'Cancel',
    confirmLabel: 'Cancel order',
    done: 'The order is cancelled',
  },
  [ORDER_ACTION.REFUND]: {
    label: 'Refund',
    confirmLabel: 'Refund money',
    done: 'The money is on its way back',
  },
}

export const OPEN_ORDER_STATUSES: OrderStatus[] = [
  OrderStatus.PROCESSING,
  OrderStatus.SENT,
]

export const UNRECEIVED_PAYMENT_STATUSES: PaymentStatus[] = [
  PaymentStatus.UNPAID,
  PaymentStatus.REFUNDING,
  PaymentStatus.REFUNDED,
  PaymentStatus.REFUND_FAILED,
]

export const REFUNDABLE_PAYMENT_STATUSES: PaymentStatus[] = [
  PaymentStatus.PAID,
  PaymentStatus.REFUNDING,
  PaymentStatus.REFUND_FAILED,
]

export const STALE_ORDER_CODES: ApiFailureCode[] = [
  API_FAILURE_CODE.VALIDATION_FAILED,
  API_FAILURE_CODE.CONFLICT,
]
