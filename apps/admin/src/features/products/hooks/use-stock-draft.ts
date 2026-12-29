import { useState } from 'react'
import { formatChange, parseChange } from '../utils'
import { CHANGE_PATTERN } from '../constants'
import type { StockDraft, StockStep } from '../types'

export function useStockDraft() {
  const [texts, setTexts] = useState<StockDraft>({})
  const [shortSizeIds, setShortSizeIds] = useState<string[]>([])

  function type(sizeId: string, text: string) {
    if (!CHANGE_PATTERN.test(text)) return

    setTexts((current) => ({ ...current, [sizeId]: text }))
    setShortSizeIds((current) => current.filter((id) => id !== sizeId))
  }

  function step(sizeId: string, direction: StockStep) {
    const change = parseChange(texts[sizeId] ?? '') + direction

    type(sizeId, formatChange(change))
  }

  function tidy(sizeId: string) {
    const change = parseChange(texts[sizeId] ?? '')

    setTexts((current) => ({ ...current, [sizeId]: formatChange(change) }))
  }

  function clear() {
    setTexts({})
    setShortSizeIds([])
  }

  return {
    texts,
    shortSizeIds,
    type,
    step,
    tidy,
    clear,
    markShort: setShortSizeIds,
  }
}
