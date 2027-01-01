import { DELIVERY_METHOD } from '@/modules/sales/delivery/delivery.enums'
import { minutes } from '@/shared/utils'
import { ORDER_STATUS, PAYMENT_METHOD, PAYMENT_STATUS } from './orders.enums'

export const ORDER_NOT_FOUND_MESSAGE = 'Order not found'

export const MIN_ONLINE_PAYMENT = 50

export const FIRST_ORDER_NUMBER = 10_001

export const ORDER_TOKEN_MAX_LENGTH = 64

export const ORDER_NUMBER_MAX = 2_147_483_647

export const ORDER_NUMBER_SEARCH_PATTERN = /^\d{1,9}$/

const MONEY_NOT_HELD_STATUSES = [
  PAYMENT_STATUS.UNPAID,
  PAYMENT_STATUS.REFUNDING,
  PAYMENT_STATUS.REFUNDED,
  PAYMENT_STATUS.REFUND_FAILED,
] as const

export const MONEY_RETURNED_STATUSES = [
  PAYMENT_STATUS.REFUNDING,
  PAYMENT_STATUS.REFUNDED,
] as const

export const ORDER_STATUS_TRANSITIONS = {
  [ORDER_STATUS.PROCESSING]: [
    ORDER_STATUS.SENT,
    ORDER_STATUS.COMPLETED,
    ORDER_STATUS.CANCELLED,
  ],
  [ORDER_STATUS.SENT]: [ORDER_STATUS.COMPLETED, ORDER_STATUS.CANCELLED],
  [ORDER_STATUS.COMPLETED]: [],
  [ORDER_STATUS.CANCELLED]: [],
} as const

export const ORDER_STATUS_LABELS = {
  [ORDER_STATUS.PROCESSING]: 'processing',
  [ORDER_STATUS.SENT]: 'on its way',
  [ORDER_STATUS.COMPLETED]: 'completed',
  [ORDER_STATUS.CANCELLED]: 'canceled',
}

export const DELIVERY_STATUS_LABELS = {
  [DELIVERY_METHOD.PICKUP]: {
    ...ORDER_STATUS_LABELS,
    [ORDER_STATUS.SENT]: 'ready for pickup',
  },
  [DELIVERY_METHOD.COURIER]: ORDER_STATUS_LABELS,
}

export const PAYMENT_STATUSES_BARRING = {
  [ORDER_STATUS.PROCESSING]: [],
  [ORDER_STATUS.SENT]: MONEY_NOT_HELD_STATUSES,
  [ORDER_STATUS.COMPLETED]: MONEY_NOT_HELD_STATUSES,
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

export const ORDERS_CSV_HEADINGS = [
  'Number',
  'Placed (UTC)',
  'Status',
  'Payment',
  'Payment status',
  'Delivery',
  'First name',
  'Last name',
  'Email',
  'Phone',
  'Shop or address',
  'Pairs',
  'Number of pairs',
  'Subtotal',
  'Sale discount',
  'Promo code',
  'Promo discount',
  'Delivery price',
  'Total',
  'Comment',
]

export const ORDER_BY_TOKEN_LIMIT = { limit: 20, ttl: minutes(1) }

export const ORDER_BY_REQUEST_LIMIT = { limit: 30, ttl: minutes(1) }

export const GUEST_ORDERS_LIMIT = { limit: 30, ttl: minutes(1) }
