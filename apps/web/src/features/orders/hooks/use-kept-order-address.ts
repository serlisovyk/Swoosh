import { useSyncExternalStore } from 'react'
import { readOrderAddress } from '../utils'

export function useKeptOrderAddress() {
  return useSyncExternalStore(
    () => () => {},
    readOrderAddress,
    () => undefined,
  )
}
