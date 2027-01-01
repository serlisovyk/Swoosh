import { and, eq, type SQL } from 'drizzle-orm'
import { notificationReads, notifications } from './notifications.tables'

export function toReadBy(userId: string): SQL | undefined {
  return and(
    eq(notificationReads.notificationId, notifications.id),
    eq(notificationReads.userId, userId),
  )
}
