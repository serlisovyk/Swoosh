import {
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core'
import { users } from '@/modules/identity/users/users.tables'
import { NOTIFICATION_EVENT } from './notifications.enums'

export const notificationEvent = pgEnum(
  'notification_event',
  NOTIFICATION_EVENT,
)

export const notifications = pgTable(
  'notifications',
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    event: notificationEvent().notNull(),
    subjectId: uuid('subject_id').notNull(),
    subjectName: text('subject_name'),
  },
  (table) => [index('notifications_subject_id_index').on(table.subjectId)],
)

export const notificationReads = pgTable(
  'notification_reads',
  {
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    notificationId: integer('notification_id')
      .notNull()
      .references(() => notifications.id, { onDelete: 'cascade' }),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.notificationId] }),
    index('notification_reads_notification_id_index').on(table.notificationId),
  ],
)
