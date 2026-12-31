import type { AdminPickupShop } from './shop.models'
import type { PickupShopRow } from './shop.types'

export function toHoursByShopId(shops: PickupShopRow[]): Map<string, string> {
  return new Map(shops.map(({ id, openingHours }) => [id, openingHours]))
}

export function toAdminPickupShop({
  closedAt,
  ...shop
}: PickupShopRow): AdminPickupShop {
  return { ...shop, isOpen: !closedAt }
}
