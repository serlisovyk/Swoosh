import { useState, type KeyboardEvent } from 'react'
import { toOptionId } from '../utils'
import type { SearchResult } from '../types'

export function useChosenResult(
  listId: string,
  results: SearchResult[],
  onOpen: (result: SearchResult) => void,
) {
  const [chosenId, setChosenId] = useState<string>()

  const foundIndex = results.findIndex(({ id }) => id === chosenId)
  const index = Math.max(foundIndex, 0)
  const chosen = results[index]

  function move(step: number) {
    const next = results.at((index + step) % results.length)

    if (!next) return

    setChosenId(next.id)
    document
      .getElementById(toOptionId(listId, next.id))
      ?.scrollIntoView({ block: 'nearest' })
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (!chosen) return

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      move(1)
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault()
      move(-1)
    }

    if (event.key === 'Enter') {
      event.preventDefault()
      onOpen(chosen)
    }
  }

  function forget() {
    setChosenId(undefined)
  }

  return { chosen, choose: setChosenId, forget, handleKeyDown }
}
