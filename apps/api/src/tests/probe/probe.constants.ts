import { minutes } from '@nestjs/throttler'

export const PROBE_SIZE = { SMALL: 'small', LARGE: 'large' } as const

export const PROBE_SECRET = 'top-secret connection string'

export const PROBE_LIMIT = { limit: 2, ttl: minutes(5) }
