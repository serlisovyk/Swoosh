import { ROUTES } from '@/shared/config'
import type { ListOrigin } from '../../types'

function isListOrigin(state: unknown): state is ListOrigin {
  return (
    typeof state === 'object' &&
    state !== null &&
    'listQuery' in state &&
    typeof state.listQuery === 'string'
  )
}

export function readListHref(state: unknown): string {
  if (!isListOrigin(state)) return ROUTES.ORDERS

  return `${ROUTES.ORDERS}${state.listQuery}`
}
