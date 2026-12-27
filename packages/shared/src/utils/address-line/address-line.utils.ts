import type { AddressParts } from '../../types'

export function toAddressLine(address: AddressParts): string {
  const { company, street, house, city, region, postalCode } = address

  return [company, street, house, city, region, postalCode]
    .filter(Boolean)
    .join(', ')
}
