import { days } from '@/shared/utils'

export const OLD_NOTIFICATIONS_JOB = 'remove-old-notifications'

export const OLD_NOTIFICATIONS_CRON = '0 3 * * *'

export const NOTIFICATION_LIFETIME_MS = days(30)

export const UNREAD_COUNT_LIMIT = 100
