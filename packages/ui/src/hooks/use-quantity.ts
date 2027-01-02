import { useState } from 'react'
import { clamp, keepDigits, resolveQuantity } from '@ui/utils'
import { QUANTITY_MIN } from '@ui/constants'
import type { QuantityOptions, StepDirection } from '@ui/types'

export function useQuantity({ value, max, onValueChange }: QuantityOptions) {
  const [draft, setDraft] = useState<string | null>(null)

  const isOutOfStock = max !== undefined && max < QUANTITY_MIN
  const isAtMin = isOutOfStock || value <= QUANTITY_MIN
  const isAtMax = isOutOfStock || (max !== undefined && value >= max)

  function change(next: number) {
    if (!isOutOfStock && next !== value) onValueChange(next)
  }

  function readDraft() {
    if (draft === null) {
      return value
    }

    setDraft(null)

    return resolveQuantity(draft, value, QUANTITY_MIN, max)
  }

  function type(text: string) {
    setDraft(keepDigits(text))
  }

  function commit() {
    change(readDraft())
  }

  function step(direction: StepDirection) {
    const from = readDraft()
    const isAtLimit =
      direction === 1 ? max !== undefined && from >= max : from <= QUANTITY_MIN

    change(isAtLimit ? from : clamp(from + direction, QUANTITY_MIN, max))
  }

  return {
    text: draft ?? String(value),
    isAtMin,
    isAtMax,
    type,
    commit,
    step,
  }
}
