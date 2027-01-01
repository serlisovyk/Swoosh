import type { SyntheticEvent } from 'react'

export function preventDefault(event: SyntheticEvent) {
  event.preventDefault()
}

export function subscribeToVisibility(onChange: () => void) {
  document.addEventListener('visibilitychange', onChange)

  return () => document.removeEventListener('visibilitychange', onChange)
}
