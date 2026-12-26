import { getDelivery } from '@/features/delivery'
import { LoadFailure } from '@/shared/components'
import { CheckoutContent } from '../checkout-content'

export async function CheckoutDelivery() {
  const delivery = await getDelivery()

  if (!delivery) {
    return (
      <LoadFailure message="The shops could not be loaded right now. Please try again later." />
    )
  }

  return <CheckoutContent shops={delivery.shops} />
}
