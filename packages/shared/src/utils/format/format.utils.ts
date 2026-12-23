import { CENTS_IN_DOLLAR, PRICE_FORMAT } from '../../constants/format.constants'

export function formatPrice(cents: number): string {
  return PRICE_FORMAT.format(cents / CENTS_IN_DOLLAR)
}
