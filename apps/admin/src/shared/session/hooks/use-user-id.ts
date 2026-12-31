import { useOutletContext } from 'react-router'
import type { PanelContext } from '../types'

export function useUserId() {
  const { userId } = useOutletContext<PanelContext>()

  return userId
}
