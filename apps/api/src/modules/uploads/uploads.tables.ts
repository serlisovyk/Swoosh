import {
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core'
import { FILE_STATE } from './uploads.constants'

export const fileState = pgEnum('file_state', FILE_STATE)

export const files = pgTable('files', {
  id: uuid().primaryKey().defaultRandom(),
  key: text().notNull(),
  contentType: text('content_type').notNull(),
  size: integer().notNull(),
  state: fileState().notNull().default(FILE_STATE.PENDING),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
})
