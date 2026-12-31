import { DELIVERY_METHOD, type DeliveryMethod } from './delivery.enums'
import type { DeliveryPriceRules } from './delivery.types'

export function toDeliveryPrice(
  method: DeliveryMethod,
  itemsPrice: number,
  { courierPrice, freeCourierFrom }: DeliveryPriceRules,
): number {
  if (method === DELIVERY_METHOD.PICKUP) return 0

  if (itemsPrice >= freeCourierFrom) return 0

  return courierPrice
}
