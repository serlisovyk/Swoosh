import { useSyncExternalStore } from 'react'
import { readOrderAddress } from '../utils'

function subscribeToNothing() {
  return () => {}
}

export function useKeptOrderAddress() {
  return useSyncExternalStore(
    subscribeToNothing,
    readOrderAddress,
    () => undefined,
  )
}
