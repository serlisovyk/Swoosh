import { useState, type KeyboardEvent } from 'react'
import { keepDigits } from '@ui/utils'
import type { RangeFieldOptions } from '@ui/types'

export function useRangeField({
  value,
  formatValue,
  onType,
}: RangeFieldOptions) {
  const [draft, setDraft] = useState<string | null>(null)
  const [isFocused, setIsFocused] = useState(false)

  const shown = isFocused ? String(value) : formatValue(value)

  function focus() {
    setIsFocused(true)
  }

  function type(text: string) {
    setDraft(keepDigits(text))
  }

  function commit() {
    if (draft !== null) {
      onType(draft)
    }

    setDraft(null)
  }

  function blur() {
    commit()
    setIsFocused(false)
  }

  function keyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      commit()
    }
  }

  return { text: draft ?? shown, focus, type, blur, keyDown }
}
