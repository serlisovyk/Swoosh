import { CartItemState } from '@/shared/graphql/generated'
import { LINE_STATE_REASONS } from '../../constants'
import type { CartLine } from '../../types'

export function getLineProblem({ state, maxQuantity }: CartLine) {
  if (state === CartItemState.NOT_ENOUGH_STOCK) {
    return `Only ${maxQuantity} left`
  }

  return LINE_STATE_REASONS[state]
}
