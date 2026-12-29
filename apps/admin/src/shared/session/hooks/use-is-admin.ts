import { useOutletContext } from 'react-router'
import type { PanelContext } from '../types'

export function useIsAdmin() {
  const { isAdmin } = useOutletContext<PanelContext>()

  return isAdmin
}
