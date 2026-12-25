import { useState } from 'react'
import {
  areSameRanges,
  fitRange,
  resolveQuantity,
  setRangeSide,
} from '@ui/utils'
import type { RangeSide, RangeSliderOptions, RangeValue } from '@ui/types'

export function useRangeSlider({
  min,
  max,
  value,
  defaultValue,
  onValueChange,
  onValueCommit,
}: RangeSliderOptions) {
  const initialRange = value ?? defaultValue

  const [moved, setMoved] = useState(initialRange)
  const [chosen, setChosen] = useState(initialRange)
  const [seenValue, setSeenValue] = useState(value)

  if (!areSameRanges(value, seenValue)) {
    setSeenValue(value)

    if (!areSameRanges(value, moved)) {
      setMoved(value)
      setChosen(value)
    }
  }

  const whole = { from: min, to: max }
  const range = fitRange(moved ?? whole, min, max)

  function change(next: RangeValue) {
    if (areSameRanges(next, range)) {
      return
    }

    setMoved(next)
    onValueChange?.(next)
  }

  function choose(next: RangeValue) {
    if (areSameRanges(next, fitRange(chosen ?? whole, min, max))) {
      return
    }

    setChosen(next)
    onValueCommit?.(next)
  }

  function move(side: RangeSide, next: number) {
    change(setRangeSide(range, side, next))
  }

  function commit(side: RangeSide, next: number) {
    choose(setRangeSide(range, side, next))
  }

  function type(side: RangeSide, draft: string) {
    const typed = resolveQuantity(draft, range[side], min, max)
    const next = setRangeSide(range, side, typed)

    change(next)
    choose(next)
  }

  return { range, move, commit, type }
}
