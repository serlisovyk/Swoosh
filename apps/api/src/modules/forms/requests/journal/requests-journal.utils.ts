import {
  JOURNAL_FIELD,
  type JournalAction,
  type NewJournalEntry,
} from '@/modules/platform/journal'
import type { RequestStatus } from '../requests.enums'
import type { DatedRecord, JournaledRequest } from './requests-journal.types'

export function toStatusEntry(
  action: JournalAction,
  request: JournaledRequest,
  status: RequestStatus,
): NewJournalEntry {
  const change = {
    field: JOURNAL_FIELD.STATUS,
    before: request.status,
    after: status,
  }

  return { ...toRequestSubject(request), action, changes: [change] }
}

export function toNoteEntry(
  action: JournalAction,
  request: JournaledRequest,
): NewJournalEntry {
  const note = { field: JOURNAL_FIELD.NOTE, before: null, after: null }

  return { ...toRequestSubject(request), action, changes: [note] }
}

export function toRemovalEntry(
  action: JournalAction,
  record: DatedRecord,
): NewJournalEntry {
  return { ...toRequestSubject(record), action, changes: [] }
}

function toRequestSubject({ id, createdAt }: DatedRecord) {
  const [date, time = ''] = createdAt.toISOString().split('T')

  return { subjectId: id, subjectName: `${date} ${time.slice(0, 5)} UTC` }
}
