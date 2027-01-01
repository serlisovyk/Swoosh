import { DeliveryMethod } from '@/shared/graphql/generated'
import type { DeliveryChoice } from '../../types'

export function isByCourier({ deliveryMethod }: DeliveryChoice) {
  return deliveryMethod === DeliveryMethod.COURIER
}
