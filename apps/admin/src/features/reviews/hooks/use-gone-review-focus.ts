import { useRef } from 'react'

export function useGoneReviewFocus() {
  const listRef = useRef<HTMLElement>(null)

  function focusAfterGone(neighbour: Element | null | undefined) {
    const list = listRef.current

    const hasLeft =
      document.activeElement !== document.body &&
      !list?.contains(document.activeElement)

    if (hasLeft) return

    const isStillThere =
      neighbour instanceof HTMLElement && neighbour.isConnected
    const target = isStillThere ? neighbour : list

    target?.focus()
  }

  return { listRef, focusAfterGone }
}
