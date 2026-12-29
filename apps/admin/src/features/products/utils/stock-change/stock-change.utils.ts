import type { FieldErrors } from '@swoosh/shared'
import { MINUS_SIGN, REFUSED_FIELD_PATTERN, SIZE_FIELD } from '../../constants'
import type {
  StockChange,
  StockColor,
  StockDraft,
  StockRefusal,
} from '../../types'

export function parseChange(text: string): number {
  const change = Number(text.replace(MINUS_SIGN, '-'))

  if (Number.isNaN(change)) return 0

  return change
}

export function formatChange(change: number): string {
  if (change === 0) return ''
  if (change < 0) return `${MINUS_SIGN}${-change}`

  return `+${change}`
}

export function toStockChanges(
  colors: StockColor[],
  draft: StockDraft,
): StockChange[] {
  const sizes = colors.flatMap((color) => color.sizes)

  const changes = sizes.map(({ id }) => ({
    sizeId: id,
    change: parseChange(draft[id] ?? ''),
  }))

  return changes.filter(({ change }) => change !== 0)
}

export function readStockRefusal(
  fields: FieldErrors,
  changes: StockChange[],
): StockRefusal {
  const refusal: StockRefusal = { shortSizeIds: [], hasGoneSize: false }

  for (const path of Object.keys(fields)) {
    const [, index, field] = REFUSED_FIELD_PATTERN.exec(path) ?? []
    const sizeId = changes[Number(index)]?.sizeId

    if (!sizeId) continue

    if (field === SIZE_FIELD) {
      refusal.hasGoneSize = true
    } else {
      refusal.shortSizeIds.push(sizeId)
    }
  }

  return refusal
}
