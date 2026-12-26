import { CENTS_IN_DOLLAR, formatPrice } from '@swoosh/shared'

export function formatDollars(dollars: number) {
  return formatPrice(dollars * CENTS_IN_DOLLAR)
}
