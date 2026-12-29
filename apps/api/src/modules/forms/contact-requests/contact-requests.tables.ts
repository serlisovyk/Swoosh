import {
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core'
import { REQUEST_STATUS } from '@/modules/forms/requests/requests.enums'
import { requestStatus } from '@/modules/forms/requests/requests.tables'

export const contactRequests = pgTable(
  'contact_requests',
  {
    id: uuid().primaryKey().defaultRandom(),
    name: text().notNull(),
    email: text().notNull(),
    message: text().notNull(),
    status: requestStatus().notNull().default(REQUEST_STATUS.NEW),
    note: text(),
    noteVersion: integer('note_version').notNull().default(1),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index('contact_requests_status_index').on(table.status)],
)
