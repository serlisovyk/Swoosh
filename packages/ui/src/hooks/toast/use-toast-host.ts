import { useSyncExternalStore } from 'react'
import { getToastHost, subscribeToOpenDialogs } from '@ui/utils'

export function useToastHost() {
  return useSyncExternalStore(subscribeToOpenDialogs, getToastHost, () => null)
}
