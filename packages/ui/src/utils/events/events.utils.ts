import type { SyntheticEvent } from 'react'

export function preventDefault(event: SyntheticEvent) {
  event.preventDefault()
}
