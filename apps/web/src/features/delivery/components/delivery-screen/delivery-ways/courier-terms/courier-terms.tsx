import { formatPrice } from '@swoosh/shared'
import { getDelivery } from '../../../../api'

export async function CourierTerms() {
  const delivery = await getDelivery()

  if (!delivery) return

  const { courierPrice, freeCourierFrom } = delivery

  const isAlwaysFree = courierPrice === 0 || freeCourierFrom === 0

  if (isAlwaysFree) return 'The courier is free.'

  return (
    <>
      The courier costs {formatPrice(courierPrice)} and is free when your items
      come to {formatPrice(freeCourierFrom)} or more after discounts.
    </>
  )
}
