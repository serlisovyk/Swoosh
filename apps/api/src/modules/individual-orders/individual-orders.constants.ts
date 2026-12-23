import { minutes } from '@nestjs/throttler'

export const INDIVIDUAL_ORDER_STATUS = {
  NEW: 'NEW',
  IN_PROGRESS: 'IN_PROGRESS',
  CONTACTED: 'CONTACTED',
  COMPLETED: 'COMPLETED',
  SPAM: 'SPAM',
  ARCHIVED: 'ARCHIVED',
} as const

export const CREATE_INDIVIDUAL_ORDER_LIMIT = { limit: 5, ttl: minutes(5) }

export const INDIVIDUAL_ORDER_NOT_FOUND_MESSAGE = 'Individual order not found'
