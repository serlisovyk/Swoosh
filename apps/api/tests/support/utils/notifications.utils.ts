import type { INestApplication } from '@nestjs/common'
import { jest } from '@jest/globals'
import { DatabaseService } from '@/common/database'
import { NotificationsService } from '@/modules/platform/notifications'
import { askAs } from './account.utils'
import { queryRows } from './database.utils'
import {
  MARK_ALL_READ,
  MARK_READ,
  NOTIFICATIONS,
  UNREAD_COUNT,
} from './notifications.constants'
import type {
  EventRow,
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

export function findEvents(app: INestApplication): Promise<EventRow[]> {
  return queryRows<EventRow>(
    app.get(DatabaseService),
    `select event, subject_id as "subjectId", subject_name as "subjectName"
     from notifications order by id`,
  )
}

export async function forgetNotifications(
  app: INestApplication,
): Promise<void> {
  await app.get(DatabaseService).db.$client.query('delete from notifications')
}

export function failAfterNotification(app: INestApplication): void {
  const service = app.get(NotificationsService)
  const add = service.add.bind(service)

  jest
    .spyOn(service, 'add')
    .mockImplementation(async (notification, transaction) => {
      await add(notification, transaction)

      throw new Error('the change was not saved')
    })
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
