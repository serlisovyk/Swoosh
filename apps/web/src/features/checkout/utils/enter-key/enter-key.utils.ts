import type { KeyboardEvent } from 'react'

export function holdOrderOnEnter(event: KeyboardEvent) {
  const isInField = event.target instanceof HTMLInputElement

  if (isInField && event.key === 'Enter') event.preventDefault()
}
