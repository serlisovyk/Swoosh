import type { INestApplication } from '@nestjs/common'
import { DatabaseService } from '@/common/database'
import { askAs } from './account.utils'
import {
  MARK_ALL_READ,
  MARK_READ,
  NOTIFICATIONS,
  UNREAD_COUNT,
} from './notifications.constants'
import type {
  NotificationReply,
  NotificationsReply,
  UnreadCountReply,
} from './notifications.types'

export async function readNotifications(
  app: INestApplication,
  cookie: string,
  input: object = {},
): Promise<NotificationReply[]> {
  const reply = await askAs(app, cookie, NOTIFICATIONS, { input })

  if (!isNotifications(reply)) throw new Error(JSON.stringify(reply))

  return reply.data.notifications.items
}

export async function countUnread(
  app: INestApplication,
  cookie: string,
): Promise<number> {
  const reply = await askAs(app, cookie, UNREAD_COUNT)

  if (!isUnreadCount(reply)) throw new Error(JSON.stringify(reply))

  return reply.data.unreadNotificationCount
}

export function markRead(
  app: INestApplication,
  cookie: string,
  id: number,
): Promise<unknown> {
  return askAs(app, cookie, MARK_READ, { id })
}

export function markAllRead(
  app: INestApplication,
  cookie: string,
  upTo: number,
): Promise<unknown> {
  return askAs(app, cookie, MARK_ALL_READ, { upTo })
}

export async function forgetNotifications(
  app: INestApplication,
): Promise<void> {
  await app.get(DatabaseService).db.$client.query('delete from notifications')
}

function isNotifications(reply: unknown): reply is NotificationsReply {
  return hasData(reply)
}

function isUnreadCount(reply: unknown): reply is UnreadCountReply {
  return hasData(reply)
}

function hasData(reply: unknown): boolean {
  return (
    typeof reply === 'object' &&
    reply !== null &&
    'data' in reply &&
    reply.data !== null
  )
}
