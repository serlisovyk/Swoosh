import { minutes } from '@nestjs/throttler'

export const GENERAL_LIMIT = { limit: 60, ttl: minutes(1) }

export const WEB_SERVER_SECRET_HEADER = 'x-web-server-secret'

export const RATE_LIMIT_MESSAGE = 'Too many requests'
