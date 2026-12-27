import {
  CENTS_IN_DOLLAR,
  DATE_FORMAT,
  PRICE_FORMAT,
} from '../../constants/format.constants'

export function formatPrice(cents: number): string {
  return PRICE_FORMAT.format(cents / CENTS_IN_DOLLAR)
}

export function formatDeliveryPrice(price: number): string {
  if (price === 0) return 'Free'

  return formatPrice(price)
}

export function formatDate(date: string): string {
  return DATE_FORMAT.format(new Date(date))
}
