import {
  boolean,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core'
import { users } from '@/modules/identity/users/users.tables'
import { FILE_STATE } from './uploads.constants'

export const fileState = pgEnum('file_state', FILE_STATE)

export const files = pgTable(
  'files',
  {
    id: uuid().primaryKey().defaultRandom(),
    key: text().notNull(),
    contentType: text('content_type').notNull(),
    size: integer().notNull(),
    state: fileState().notNull().default(FILE_STATE.PENDING),
    isPrivate: boolean('is_private').notNull().default(false),
    ownerId: uuid('owner_id').references(() => users.id, {
      onDelete: 'set null',
    }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index('files_owner_id_index').on(table.ownerId)],
)
