import {
  JOURNAL_ACTION,
  JOURNAL_FIELD,
  type JournalChangeRecord,
  type NewJournalEntry,
} from '@/modules/platform/journal'
import type { OrderRow } from './orders.types'

export function toStatusEntry(
  before: OrderRow,
  after: OrderRow,
): NewJournalEntry {
  const status = {
    field: JOURNAL_FIELD.STATUS,
    before: before.status,
    after: after.status,
  }

  const reason = after.cancellationReason
    ? [toFact(JOURNAL_FIELD.CANCELLATION_REASON)]
    : []

  return {
    ...toOrderSubject(after),
    action: JOURNAL_ACTION.ORDER_STATUS_CHANGED,
    changes: [status, ...reason],
  }
}

function toOrderSubject({ id, number }: OrderRow) {
  return { subjectId: id, subjectName: String(number) }
}

function toFact(field: JournalChangeRecord['field']): JournalChangeRecord {
  return { field, before: null, after: null }
}
