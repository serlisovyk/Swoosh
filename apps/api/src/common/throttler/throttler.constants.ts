import { minutes } from '@/shared/utils'

export const WEB_SERVER_SECRET_HEADER = 'x-web-server-secret'

export const GENERAL_LIMIT = { limit: 60, ttl: minutes(1) }

export const FIVE_PER_MINUTE_LIMIT = { limit: 5, ttl: minutes(1) }

export const FIVE_PER_FIVE_MINUTES_LIMIT = { limit: 5, ttl: minutes(5) }
