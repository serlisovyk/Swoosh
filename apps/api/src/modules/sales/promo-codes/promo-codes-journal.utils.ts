import {
  JOURNAL_ACTION,
  JOURNAL_FIELD,
  type JournalChangeRecord,
  type NewJournalEntry,
} from '@/modules/platform/journal'
import type { PromoCodeRow } from './promo-codes.types'

function toText(value: number | boolean | null): string | null {
  if (value === null) return null

  return String(value)
}

function toDiscountChange({
  percent,
  amount,
}: PromoCodeRow): JournalChangeRecord {
  if (percent === null) {
    return { field: JOURNAL_FIELD.AMOUNT, before: null, after: toText(amount) }
  }

  return { field: JOURNAL_FIELD.PERCENT, before: null, after: toText(percent) }
}

export function toCreationEntry(promoCode: PromoCodeRow): NewJournalEntry {
  const { id, code } = promoCode

  const discount = toDiscountChange(promoCode)

  return {
    action: JOURNAL_ACTION.PROMO_CODE_CREATED,
    subjectId: id,
    subjectName: code,
    changes: [discount],
  }
}

export function toChangeEntry(
  before: PromoCodeRow,
  after: PromoCodeRow,
): NewJournalEntry | undefined {
  const values: JournalChangeRecord[] = [
    { field: JOURNAL_FIELD.CODE, before: before.code, after: after.code },
    {
      field: JOURNAL_FIELD.PERCENT,
      before: toText(before.percent),
      after: toText(after.percent),
    },
    {
      field: JOURNAL_FIELD.AMOUNT,
      before: toText(before.amount),
      after: toText(after.amount),
    },
    {
      field: JOURNAL_FIELD.MINIMUM_SUM,
      before: toText(before.minimumSum),
      after: toText(after.minimumSum),
    },
    {
      field: JOURNAL_FIELD.EXPIRES_AT,
      before: before.expiresAt?.toISOString() ?? null,
      after: after.expiresAt?.toISOString() ?? null,
    },
    {
      field: JOURNAL_FIELD.MAX_USES,
      before: toText(before.maxUses),
      after: toText(after.maxUses),
    },
    {
      field: JOURNAL_FIELD.IS_ACTIVE,
      before: toText(before.isActive),
      after: toText(after.isActive),
    },
  ]

  const changes = values.filter((change) => change.before !== change.after)

  if (changes.length === 0) return

  return {
    action: JOURNAL_ACTION.PROMO_CODE_CHANGED,
    subjectId: after.id,
    subjectName: after.code,
    changes,
  }
}
