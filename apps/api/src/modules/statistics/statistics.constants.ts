import { minutes } from '@/shared/utils'

export const STATISTICS_DAYS_MAX = 366

export const STATISTICS_LIMIT = { limit: 30, ttl: minutes(1) }
