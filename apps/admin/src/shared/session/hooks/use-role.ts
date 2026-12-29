import { useOutletContext } from 'react-router'
import type { PanelContext } from '../types'

export function useRole() {
  const { role } = useOutletContext<PanelContext>()

  return role
}
