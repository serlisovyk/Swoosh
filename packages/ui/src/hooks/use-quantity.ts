import { useState } from 'react'
import { clampQuantity, resolveQuantity } from '@ui/utils'
import type { QuantityOptions, StepDirection } from '@ui/types'

export function useQuantity({
  value,
  defaultValue,
  min,
  max,
  onValueChange,
}: QuantityOptions) {
  const [ownQuantity, setOwnQuantity] = useState(defaultValue ?? min)
  const [draft, setDraft] = useState<string | null>(null)

  const quantity = value ?? ownQuantity
  const isOutOfStock = max !== undefined && max < min
  const isAtMin = isOutOfStock || quantity <= min
  const isAtMax = isOutOfStock || (max !== undefined && quantity >= max)

  function change(next: number) {
    if (isOutOfStock || next === quantity) {
      return
    }

    setOwnQuantity(next)
    onValueChange?.(next)
  }

  function readDraft() {
    if (draft === null) {
      return quantity
    }

    setDraft(null)

    return resolveQuantity(draft, quantity, min, max)
  }

  function type(text: string) {
    setDraft(text.replace(/\D/g, ''))
  }

  function commit() {
    change(readDraft())
  }

  function step(direction: StepDirection) {
    const from = readDraft()
    const isAtLimit =
      direction === 1 ? max !== undefined && from >= max : from <= min

    change(isAtLimit ? from : clampQuantity(from + direction, min, max))
  }

  return {
    text: draft ?? String(quantity),
    isAtMin,
    isAtMax,
    type,
    commit,
    step,
  }
}
