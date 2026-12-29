import {
  JournalAction,
  JournalField,
  JournalSection,
  OrderStatus,
} from '@/shared/graphql/generated'
import type { JournalOverrides } from '../types'

export const AUTHOR_ID = '6f1d2c3b-4a59-4876-8b21-0c9d8e7f6a5b'

export function createJournalChange(overrides: JournalOverrides = {}) {
  return {
    __typename: 'JournalChange',
    field: JournalField.STATUS,
    detail: null,
    before: OrderStatus.PROCESSING,
    after: OrderStatus.COMPLETED,
    ...overrides,
  }
}

export function createJournalEntry(overrides: JournalOverrides = {}) {
  return {
    __typename: 'JournalEntry',
    id: '1',
    createdAt: new Date('2026-12-28T14:10:00').toISOString(),
    action: JournalAction.ORDER_STATUS_CHANGED,
    section: JournalSection.ORDERS,
    subjectId: 'order-10214',
    subjectName: '10214',
    author: { __typename: 'JournalAuthor', name: 'Maria' },
    changes: [createJournalChange()],
    ...overrides,
  }
}

export function createJournalAnswer(
  items = [createJournalEntry()],
  total = items.length,
) {
  return { data: { journal: { __typename: 'JournalPage', total, items } } }
}
