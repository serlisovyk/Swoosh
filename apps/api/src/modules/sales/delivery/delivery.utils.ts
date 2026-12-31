import type { DeliveryPrices } from '@/modules/platform/shop'
import { DELIVERY_METHOD, type DeliveryMethod } from './delivery.enums'

export function toDeliveryPrice(
  method: DeliveryMethod,
  itemsPrice: number,
  { courierPrice, freeCourierFrom }: DeliveryPrices,
): number {
  if (method === DELIVERY_METHOD.PICKUP) return 0

  if (itemsPrice >= freeCourierFrom) return 0

  return courierPrice
}
