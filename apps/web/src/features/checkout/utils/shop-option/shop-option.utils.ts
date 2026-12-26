import type { PickupShop } from '../../types'

export function toShopOption({ id, name, address, openingHours }: PickupShop) {
  return { value: id, label: `${name}, ${address}. ${openingHours}` }
}
