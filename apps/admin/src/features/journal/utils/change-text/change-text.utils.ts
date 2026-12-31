import { formatPrice } from '@swoosh/shared'
import type { JournalField } from '@/shared/graphql/generated'
import { formatDateTime } from '@/shared/utils'
import {
  DATE_TIME_FIELDS,
  FACT_WORDS,
  FIELD_LABELS,
  PRICE_FIELDS,
  VALUE_LABELS,
} from '../../constants'
import type { JournalRowChange } from '../../types'

export function readLabel(
  labels: Record<string, string>,
  code: string,
): string {
  return labels[code] ?? code
}

function toValueText(field: JournalField, value: string | null): string {
  if (value === null) return 'nothing'
  if (PRICE_FIELDS.includes(field)) return formatPrice(Number(value))
  if (DATE_TIME_FIELDS.includes(field)) return formatDateTime(value)

  return readLabel(VALUE_LABELS[field] ?? {}, value)
}

function toChangeText({ field, detail, before, after }: JournalRowChange) {
  const label = readLabel(FIELD_LABELS, field)
  const name = detail ? `${label} (${detail})` : label

  const isFactOnly = before === null && after === null

  if (isFactOnly) return `${name} ${FACT_WORDS[field] ?? 'changed'}`

  return `${name}: ${toValueText(field, before)} → ${toValueText(field, after)}`
}

export function toChangeLines(changes: JournalRowChange[]) {
  return changes.map((change) => ({
    id: `${change.field} ${change.detail}`,
    text: toChangeText(change),
  }))
}
