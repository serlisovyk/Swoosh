import { PICKUP_SHOPS } from '@swoosh/shared'
import type { PickupShop } from './delivery.models'
import { DELIVERY_METHOD, type DeliveryMethod } from './delivery.enums'
import { COURIER_PRICE, FREE_COURIER_FROM } from './delivery.constants'

export function toDeliveryPrice(
  method: DeliveryMethod,
  itemsPrice: number,
): number {
  if (method === DELIVERY_METHOD.PICKUP) return 0

  if (itemsPrice >= FREE_COURIER_FROM) return 0

  return COURIER_PRICE
}

export function findPickupShop(id: string): PickupShop | undefined {
  return PICKUP_SHOPS.find((shop) => shop.id === id)
}
