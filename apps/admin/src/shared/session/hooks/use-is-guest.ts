import { useOutletContext } from 'react-router'
import type { PanelContext } from '../types'

export function useIsGuest() {
  const { isGuest } = useOutletContext<PanelContext>()

  return isGuest
}
