import type { AdminPickupShop } from './shop.models'
import type { PickupShopRow } from './shop.types'

export function isOnlyShop(openIds: string[], shopId: string): boolean {
  return openIds.length === 1 && openIds.includes(shopId)
}

export function toHoursByShopId(shops: PickupShopRow[]): Map<string, string> {
  return new Map(shops.map(({ id, openingHours }) => [id, openingHours]))
}

export function toAdminPickupShop({
  closedAt,
  ...shop
}: PickupShopRow): AdminPickupShop {
  return { ...shop, isOpen: !closedAt }
}
