import {
  COURIER_PRICE,
  DELIVERY_METHOD,
  FREE_COURIER_FROM,
} from './delivery.constants'
import type { DeliveryMethod } from './delivery.types'

export function toDeliveryPrice(
  method: DeliveryMethod,
  itemsPrice: number,
): number {
  if (method === DELIVERY_METHOD.PICKUP) return 0

  if (itemsPrice >= FREE_COURIER_FROM) return 0

  return COURIER_PRICE
}
