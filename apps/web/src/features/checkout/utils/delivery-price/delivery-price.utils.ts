import { DeliveryMethod } from '@/shared/graphql/generated'
import type { Delivery } from '../../types'

export function getDeliveryPrice(
  method: DeliveryMethod | undefined,
  total: number,
  { courierPrice, freeCourierFrom }: Delivery,
) {
  if (method !== DeliveryMethod.COURIER) return 0

  if (total >= freeCourierFrom) return 0

  return courierPrice
}
