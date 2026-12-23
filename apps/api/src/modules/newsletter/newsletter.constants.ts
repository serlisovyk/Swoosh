import { minutes } from '@nestjs/throttler'

export const SUBSCRIBE_LIMIT = { limit: 5, ttl: minutes(5) }

export const SUBSCRIPTION_NOT_FOUND_MESSAGE =
  'Newsletter subscription not found'
