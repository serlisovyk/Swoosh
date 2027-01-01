import type { DeliveryPricesInput } from '@/shared/graphql/generated'
import { formatCents, toCents } from '@/shared/utils'
import type { PricesValues } from '../../types'

export function toPricesValues({
  courierPrice,
  freeCourierFrom,
}: DeliveryPricesInput): PricesValues {
  return {
    courierPrice: formatCents(courierPrice),
    freeCourierFrom: formatCents(freeCourierFrom),
  }
}

export function toPricesInput({
  courierPrice,
  freeCourierFrom,
}: PricesValues): DeliveryPricesInput {
  return {
    courierPrice: toCents(courierPrice) ?? 0,
    freeCourierFrom: toCents(freeCourierFrom) ?? 0,
  }
}
