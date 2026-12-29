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

export function toPaymentEntry(
  before: OrderRow,
  after: OrderRow,
): NewJournalEntry {
  const payment = {
    field: JOURNAL_FIELD.PAYMENT_STATUS,
    before: before.paymentStatus,
    after: after.paymentStatus,
  }

  return {
    ...toOrderSubject(after),
    action: JOURNAL_ACTION.ORDER_PAYMENT_CHANGED,
    changes: [payment],
  }
}

export function toNoteEntry(order: OrderRow): NewJournalEntry {
  return {
    ...toOrderSubject(order),
    action: JOURNAL_ACTION.ORDER_NOTE_CHANGED,
    changes: [toFact(JOURNAL_FIELD.NOTE)],
  }
}

function toOrderSubject({ id, number }: OrderRow) {
  return { subjectId: id, subjectName: String(number) }
}

function toFact(field: JournalChangeRecord['field']): JournalChangeRecord {
  return { field, before: null, after: null }
}
