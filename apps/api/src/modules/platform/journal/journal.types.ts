import type { journalEntries } from './journal.tables'
import type { JournalAction, JournalField } from './journal.enums'

export interface JournalChangeRecord {
  field: JournalField
  detail?: string
  before: string | null
  after: string | null
}

export interface NewJournalEntry {
  action: JournalAction
  subjectId: string
  subjectName: string
  changes: JournalChangeRecord[]
}

export type JournalRow = typeof journalEntries.$inferSelect

export type JournalAuthorColumns = Pick<
  JournalRow,
  'authorId' | 'authorName' | 'authorRole'
>

export type NewJournalRow = typeof journalEntries.$inferInsert
