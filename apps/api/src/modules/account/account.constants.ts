import { minutes } from '@nestjs/throttler'

export const DELETE_ACCOUNT_LIMIT = { limit: 5, ttl: minutes(5) }
