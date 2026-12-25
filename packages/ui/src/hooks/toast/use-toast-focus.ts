import { useRef, type FocusEvent } from 'react'

export function useToastFocus() {
  const returnRef = useRef<HTMLElement>(null)

  function handleFocus(event: FocusEvent<HTMLElement>) {
    const from = event.relatedTarget

    if (event.currentTarget.contains(from)) return

    returnRef.current = from instanceof HTMLElement ? from : null
  }

  function moveFocus(cross: HTMLButtonElement) {
    const card = cross.closest('li')
    const neighbour = card?.nextElementSibling ?? card?.previousElementSibling
    const target = neighbour?.querySelector('button') ?? returnRef.current

    target?.focus()
  }

  return { handleFocus, moveFocus }
}
