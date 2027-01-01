import type { PickupShopInput } from '@/shared/graphql/generated'
import type { ShopRow } from '../../types'

export function toShopValues({
  name,
  address,
  openingHours,
}: ShopRow): PickupShopInput {
  return { name, address, openingHours }
}
