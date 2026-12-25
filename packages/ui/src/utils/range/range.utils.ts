import { clampQuantity } from '@ui/utils/quantity'
import type { RangeSide, RangeValue } from '@ui/types'

export function fitRange(
  { from, to }: RangeValue,
  min: number,
  max: number,
): RangeValue {
  const fittedTo = clampQuantity(to, min, max)

  return { from: clampQuantity(from, min, fittedTo), to: fittedTo }
}

export function setRangeSide(
  { from, to }: RangeValue,
  side: RangeSide,
  next: number,
): RangeValue {
  if (side === 'from') return { from: Math.min(next, to), to }

  return { from, to: Math.max(next, from) }
}

export function getRangePosition(value: number, min: number, max: number) {
  if (max <= min) return 0

  return ((value - min) / (max - min)) * 100
}

export function areSameRanges(
  first: RangeValue | undefined,
  second: RangeValue | undefined,
) {
  return first?.from === second?.from && first?.to === second?.to
}
