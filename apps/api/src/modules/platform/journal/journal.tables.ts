import {
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core'
import { userRole } from '@/modules/identity/users/users.tables'
import { JOURNAL_ACTION, JOURNAL_SECTION } from './journal.enums'
import type { JournalChangeRecord } from './journal.types'

export const journalSection = pgEnum('journal_section', JOURNAL_SECTION)

export const journalAction = pgEnum('journal_action', JOURNAL_ACTION)

export const journalEntries = pgTable(
  'journal_entries',
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    section: journalSection().notNull(),
    action: journalAction().notNull(),
    subjectId: uuid('subject_id').notNull(),
    subjectName: text('subject_name').notNull(),
    authorId: uuid('author_id'),
    authorName: text('author_name'),
    authorRole: userRole('author_role'),
    changes: jsonb().$type<JournalChangeRecord[]>().notNull(),
  },
  (table) => [
    index('journal_entries_section_index').on(table.section, table.id),
    index('journal_entries_subject_id_index').on(table.subjectId, table.id),
    index('journal_entries_author_id_index').on(table.authorId, table.id),
  ],
)
