import { minutes } from '@nestjs/throttler'
import { DELIVERY_METHOD } from '@/modules/sales/delivery/delivery.constants'

export const ORDER_STATUS = {
  PROCESSING: 'PROCESSING',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
} as const

export const ORDER_STATUS_TRANSITIONS = {
  [ORDER_STATUS.PROCESSING]: [ORDER_STATUS.COMPLETED, ORDER_STATUS.CANCELLED],
  [ORDER_STATUS.COMPLETED]: [],
  [ORDER_STATUS.CANCELLED]: [],
} as const

export const ORDER_STATUS_LABELS = {
  [ORDER_STATUS.PROCESSING]: 'processing',
  [ORDER_STATUS.COMPLETED]: 'completed',
  [ORDER_STATUS.CANCELLED]: 'canceled',
}

export const PAYMENT_METHOD = {
  ONLINE: 'ONLINE',
  CARD_ON_RECEIPT: 'CARD_ON_RECEIPT',
  CASH: 'CASH',
} as const

export const PAYMENT_STATUS = {
  UNPAID: 'UNPAID',
  PAID: 'PAID',
  REFUNDING: 'REFUNDING',
  REFUNDED: 'REFUNDED',
  REFUND_FAILED: 'REFUND_FAILED',
} as const

export const MIN_ONLINE_PAYMENT = 50

export const PAYMENT_STATUSES_BARRING = {
  [ORDER_STATUS.PROCESSING]: [],
  [ORDER_STATUS.COMPLETED]: [
    PAYMENT_STATUS.UNPAID,
    PAYMENT_STATUS.REFUNDING,
    PAYMENT_STATUS.REFUNDED,
    PAYMENT_STATUS.REFUND_FAILED,
  ],
  [ORDER_STATUS.CANCELLED]: [PAYMENT_STATUS.PAID],
} as const

export const DELIVERY_LABELS = {
  [DELIVERY_METHOD.PICKUP]: 'Store pickup',
  [DELIVERY_METHOD.COURIER]: 'Courier',
}

export const PAYMENT_LABELS = {
  [PAYMENT_METHOD.ONLINE]: 'Online',
  [PAYMENT_METHOD.CARD_ON_RECEIPT]: 'Card on delivery or pickup',
  [PAYMENT_METHOD.CASH]: 'Cash',
}

export const FIRST_ORDER_NUMBER = 10_001

export const CREATE_ORDER_LIMIT = { limit: 5, ttl: minutes(5) }

export const ORDER_BY_TOKEN_LIMIT = { limit: 20, ttl: minutes(1) }

export const ORDER_BY_REQUEST_LIMIT = { limit: 30, ttl: minutes(1) }

export const ORDER_TOKEN_MAX_LENGTH = 64

export const ORDER_NUMBER_SEARCH_PATTERN = /^\d{1,9}$/

export const ORDER_NOT_FOUND_MESSAGE = 'Order not found'

export const ORDER_NOT_INSERTED_MESSAGE = 'No order was inserted'

export const ORDERED_SIZE_MISSING_MESSAGE = 'An ordered size is not locked'
