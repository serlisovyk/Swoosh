'use client'

import { useSearchParams } from 'next/navigation'
import { LoadFailure } from '@/shared/components'
import { useOrderByRequestQuery } from '../../queries'
import { ORDER_PARAMETER } from '../../constants'
import { CheckoutSkeleton } from '../checkout-skeleton'
import { OrderNotFound } from '../order-not-found'
import { PlacedOrderDetails } from '../placed-order-details'

export function OrderPlacedContent() {
  const searchParams = useSearchParams()

  const requestId = searchParams.get(ORDER_PARAMETER)

  const { order, isNotFound, errorMessage, retry } =
    useOrderByRequestQuery(requestId)

  if (isNotFound) return <OrderNotFound />

  if (!order && errorMessage) {
    return <LoadFailure message={errorMessage} onRetry={retry} />
  }

  if (!order) return <CheckoutSkeleton />

  return <PlacedOrderDetails order={order} />
}
