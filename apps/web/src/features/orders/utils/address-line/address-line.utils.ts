import type { OrderAddress } from '../../types'

export function toAddressLine(address: OrderAddress) {
  const { company, street, house, city, region, postalCode } = address

  return [company, street, house, city, region, postalCode]
    .filter(Boolean)
    .join(', ')
}
