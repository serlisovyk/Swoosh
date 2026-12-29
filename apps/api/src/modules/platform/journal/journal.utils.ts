import { and, eq, inArray, type SQL } from 'drizzle-orm'
import type { User } from '@/modules/identity/users'
import { journalEntries } from './journal.tables'
import type { JournalInput } from './journal.input'
import type { JournalAuthor, JournalEntry } from './journal.models'
import type { JournalSection } from './journal.enums'
import { SECTION_BY_ACTION } from './journal.constants'
import type {
  JournalAuthorColumns,
  JournalRow,
  NewJournalEntry,
  NewJournalRow,
} from './journal.types'

export function toJournalRow(
  entry: NewJournalEntry,
  author: User | null,
): NewJournalRow {
  return {
    ...entry,
    section: SECTION_BY_ACTION[entry.action],
    authorId: author?.id ?? null,
    authorName: author ? (author.name ?? author.email) : null,
    authorRole: author?.role ?? null,
  }
}

export function toJournalAuthor({
  authorId,
  authorName,
  authorRole,
}: JournalAuthorColumns): JournalAuthor | null {
  if (!authorId || !authorName || !authorRole) return null

  return { id: authorId, name: authorName, role: authorRole }
}

export function toJournalEntry({
  authorId,
  authorName,
  authorRole,
  ...entry
}: JournalRow): JournalEntry {
  const author = toJournalAuthor({ authorId, authorName, authorRole })

  return { ...entry, author }
}

export function toJournalFilter(
  { section, authorId, subjectId }: JournalInput,
  allowed: JournalSection[],
): SQL | undefined {
  const bySection = section ? eq(journalEntries.section, section) : undefined
  const byAuthor = authorId ? eq(journalEntries.authorId, authorId) : undefined
  const bySubject = subjectId
    ? eq(journalEntries.subjectId, subjectId)
    : undefined

  return and(
    inArray(journalEntries.section, allowed),
    bySection,
    byAuthor,
    bySubject,
  )
}
