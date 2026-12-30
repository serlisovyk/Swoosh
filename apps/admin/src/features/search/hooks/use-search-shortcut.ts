import { useEffect, useEffectEvent } from 'react'
import { isSearchShortcut } from '../utils'

export function useSearchShortcut(onPress: () => void) {
  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (!isSearchShortcut(event)) return

    event.preventDefault()

    const isWindowOpen = document.querySelector('dialog[open]') !== null

    if (!isWindowOpen) onPress()
  })

  useEffect(() => {
    const listen = (event: KeyboardEvent) => handleKeyDown(event)

    window.addEventListener('keydown', listen)

    return () => window.removeEventListener('keydown', listen)
  }, [])
}
