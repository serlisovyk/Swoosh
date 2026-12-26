import { formatPrice } from '@swoosh/shared'

export function formatDeliveryPrice(price: number) {
  if (price === 0) return 'Free'

  return formatPrice(price)
}
