import { useSyncExternalStore } from 'react'
import { subscribeToVisibility } from '@ui/utils'

export function useDocumentHidden() {
  return useSyncExternalStore(
    subscribeToVisibility,
    () => document.hidden,
    () => false,
  )
}
