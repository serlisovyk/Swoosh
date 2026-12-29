import { minutes } from '@/shared/utils'

export const GUEST_REQUESTS_LIMIT = { limit: 30, ttl: minutes(1) }
