import {
  JOURNAL_ACTION,
  JOURNAL_FIELD,
  type JournalChangeRecord,
  type NewJournalEntry,
} from '@/modules/platform/journal'
import { PAGE_NAMES } from './page-titles.constants'
import type { PageTitleRow } from './page-titles.types'

export function toPageTitleEntry(
  before: PageTitleRow,
  after: PageTitleRow,
): NewJournalEntry | undefined {
  const changes: JournalChangeRecord[] = []

  if (before.title !== after.title) {
    changes.push({
      field: JOURNAL_FIELD.TITLE,
      before: before.title || null,
      after: after.title || null,
    })
  }

  if (before.description !== after.description) {
    changes.push({
      field: JOURNAL_FIELD.DESCRIPTION,
      before: null,
      after: null,
    })
  }

  if (changes.length === 0) return

  return {
    action: JOURNAL_ACTION.PAGE_TITLE_CHANGED,
    subjectId: after.id,
    subjectName: PAGE_NAMES[after.page],
    changes,
  }
}
