import type { ListOrigin } from '../../types'

function isListOrigin(state: unknown): state is ListOrigin {
  return (
    typeof state === 'object' &&
    state !== null &&
    'listQuery' in state &&
    typeof state.listQuery === 'string'
  )
}

export function readListHref(state: unknown, listPath: string): string {
  if (!isListOrigin(state)) return listPath

  return `${listPath}${state.listQuery}`
}
