import type { FieldErrors } from '@swoosh/shared'
import { CART_REFUSAL_MESSAGES, TOTAL_CHANGED_MESSAGE } from '../../constants'

export function getCartRefusal({ cart, expectedTotal }: FieldErrors = {}) {
  if (expectedTotal) return TOTAL_CHANGED_MESSAGE

  if (cart) return CART_REFUSAL_MESSAGES[cart]
}
