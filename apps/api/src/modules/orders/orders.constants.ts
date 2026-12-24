import { minutes } from '@nestjs/throttler'
import { DELIVERY_METHOD } from '@/modules/delivery/delivery.constants'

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
  [ORDER_STATUS.PROCESSING]: 'в обработке',
  [ORDER_STATUS.COMPLETED]: 'выполнен',
  [ORDER_STATUS.CANCELLED]: 'отменён',
}

export const PAYMENT_METHOD = {
  ONLINE: 'ONLINE',
  CARD_ON_RECEIPT: 'CARD_ON_RECEIPT',
  CASH: 'CASH',
} as const

export const DELIVERY_LABELS = {
  [DELIVERY_METHOD.PICKUP]: 'Самовывоз из магазина',
  [DELIVERY_METHOD.COURIER]: 'Курьер',
}

export const PAYMENT_LABELS = {
  [PAYMENT_METHOD.ONLINE]: 'Онлайн',
  [PAYMENT_METHOD.CARD_ON_RECEIPT]: 'Картой при получении',
  [PAYMENT_METHOD.CASH]: 'Наличными',
}

export const FIRST_ORDER_NUMBER = 10_001

export const CREATE_ORDER_LIMIT = { limit: 5, ttl: minutes(5) }

export const ORDER_BY_TOKEN_LIMIT = { limit: 20, ttl: minutes(1) }

export const ORDER_TOKEN_MAX_LENGTH = 64

export const ORDER_NUMBER_SEARCH_PATTERN = /^\d{1,9}$/

export const ORDER_NOT_FOUND_MESSAGE = 'Order not found'

export const ORDER_NOT_INSERTED_MESSAGE = 'No order was inserted'

export const ORDERED_SIZE_MISSING_MESSAGE = 'An ordered size is not locked'
