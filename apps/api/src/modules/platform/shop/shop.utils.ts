import type { AdminPickupShop } from './shop.models'
import type { PickupShopRow } from './shop.types'

export function toAdminPickupShop({
  closedAt,
  ...shop
}: PickupShopRow): AdminPickupShop {
  return { ...shop, isOpen: !closedAt }
}
