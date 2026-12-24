import { minutes } from '@nestjs/throttler'

export const ORDER_STATUS = {
  PROCESSING: 'PROCESSING',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
} as const

export const PAYMENT_METHOD = {
  ONLINE: 'ONLINE',
  CARD_ON_RECEIPT: 'CARD_ON_RECEIPT',
  CASH: 'CASH',
} as const

export const FIRST_ORDER_NUMBER = 10_001

export const CREATE_ORDER_LIMIT = { limit: 5, ttl: minutes(5) }

export const ORDER_NOT_INSERTED_MESSAGE = 'No order was inserted'

export const ORDERED_SIZE_MISSING_MESSAGE = 'An ordered size is not locked'
