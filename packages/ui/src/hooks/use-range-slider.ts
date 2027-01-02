import { useState } from 'react'
import { isSameRange, fitRange, resolveQuantity, setRangeSide } from '@ui/utils'
import type { RangeSide, RangeSliderOptions, RangeValue } from '@ui/types'

export function useRangeSlider({
  min,
  max,
  value,
  onValueCommit,
}: RangeSliderOptions) {
  const [moved, setMoved] = useState(value)
  const [chosen, setChosen] = useState(value)
  const [seenValue, setSeenValue] = useState(value)

  if (!isSameRange(value, seenValue)) {
    setSeenValue(value)

    if (!isSameRange(value, moved)) {
      setMoved(value)
      setChosen(value)
    }
  }

  const whole = { from: min, to: max }
  const range = fitRange(moved ?? whole, min, max)

  function change(next: RangeValue) {
    if (!isSameRange(next, range)) setMoved(next)
  }

  function choose(next: RangeValue) {
    if (isSameRange(next, fitRange(chosen ?? whole, min, max))) {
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
