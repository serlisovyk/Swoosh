import { ConflictException } from '@nestjs/common'
import { toDatabaseError } from '@/common/database'
import {
  JOURNAL_ACTION,
  JOURNAL_FIELD,
  type JournalChangeRecord,
  type NewJournalEntry,
} from '@/modules/platform/journal'
import type { Category } from './categories.models'
import { FOREIGN_KEY_VIOLATION } from './categories.constants'

export function toMovedList(
  ordered: Category[],
  from: number,
  to: number,
): Category[] {
  const moved = ordered.toSpliced(from, 1)

  moved.splice(to, 0, ...ordered.slice(from, from + 1))

  return moved.map(({ id, name, slug }, index) => ({
    id,
    name,
    slug,
    position: index + 1,
  }))
}

export function toCreationEntry({ id, name, slug }: Category): NewJournalEntry {
  return {
    action: JOURNAL_ACTION.CATEGORY_CREATED,
    subjectId: id,
    subjectName: name,
    changes: [{ field: JOURNAL_FIELD.SLUG, before: null, after: slug }],
  }
}

export function toChangeEntry(
  before: Category,
  after: Category,
): NewJournalEntry | undefined {
  const values: JournalChangeRecord[] = [
    { field: JOURNAL_FIELD.NAME, before: before.name, after: after.name },
    { field: JOURNAL_FIELD.SLUG, before: before.slug, after: after.slug },
  ]

  const changes = values.filter((change) => change.before !== change.after)

  if (changes.length === 0) return

  return {
    action: JOURNAL_ACTION.CATEGORY_CHANGED,
    subjectId: after.id,
    subjectName: after.name,
    changes,
  }
}

export function toMoveEntry(
  { id, name }: Category,
  from: number,
  to: number,
): NewJournalEntry {
  const change = {
    field: JOURNAL_FIELD.POSITION,
    before: String(from),
    after: String(to),
  }

  return {
    action: JOURNAL_ACTION.CATEGORY_CHANGED,
    subjectId: id,
    subjectName: name,
    changes: [change],
  }
}

export function toDeletionEntry({ id, name }: Category): NewJournalEntry {
  return {
    action: JOURNAL_ACTION.CATEGORY_DELETED,
    subjectId: id,
    subjectName: name,
    changes: [],
  }
}

export function rethrowAsCategoryInUse(error: unknown): never {
  const code = toDatabaseError(error)?.code

  if (code !== FOREIGN_KEY_VIOLATION) throw error

  throw new ConflictException('The category has products')
}
