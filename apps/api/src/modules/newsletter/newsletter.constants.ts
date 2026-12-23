import { minutes } from '@nestjs/throttler'

export const SUBSCRIBE_LIMIT = { limit: 5, ttl: minutes(5) }
