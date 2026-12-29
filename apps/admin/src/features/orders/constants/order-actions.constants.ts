import { API_FAILURE_CODE, type ApiFailureCode } from '@swoosh/shared'
import {
  DeliveryMethod,
  OrderStatus,
  PaymentStatus,
} from '@/shared/graphql/generated'

export const ORDER_ACTION = {
  SEND: 'SEND',
  COMPLETE: 'COMPLETE',
  CANCEL: 'CANCEL',
  REFUND: 'REFUND',
} as const

export const ORDER_ACTION_STATUSES = {
  [ORDER_ACTION.SEND]: OrderStatus.SENT,
  [ORDER_ACTION.COMPLETE]: OrderStatus.COMPLETED,
  [ORDER_ACTION.CANCEL]: OrderStatus.CANCELLED,
}

export const SEND_ACTION_TEXTS = {
  [DeliveryMethod.COURIER]: {
    label: 'Mark as sent',
    toTitle: (number: number) => `Mark order ${number} as sent?`,
    warning: 'The buyer gets a letter that the order is on its way.',
    confirmLabel: 'Mark as sent',
    done: 'The order is marked as sent',
  },
  [DeliveryMethod.PICKUP]: {
    label: 'Ready for pickup',
    toTitle: (number: number) => `Mark order ${number} as ready for pickup?`,
    warning: 'The buyer gets a letter that the order is ready for pickup.',
    confirmLabel: 'Mark as ready',
    done: 'The order is ready for pickup',
  },
}

export const ORDER_ACTION_TEXTS = {
  [ORDER_ACTION.COMPLETE]: {
    label: 'Complete',
    toTitle: (number: number) => `Complete order ${number}?`,
    confirmLabel: 'Complete order',
    done: 'The order is completed',
  },
  [ORDER_ACTION.CANCEL]: {
    label: 'Cancel',
    toTitle: (number: number) => `Cancel order ${number}?`,
    confirmLabel: 'Cancel order',
    done: 'The order is cancelled',
  },
  [ORDER_ACTION.REFUND]: {
    label: 'Refund',
    toTitle: (number: number) => `Refund order ${number}?`,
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
