'use client'

import { useSearchParams } from 'next/navigation'
import { LoadFailure } from '@swoosh/ui'
import { OrderNotFound, OrderSkeleton } from '@/features/orders'
import { useOrderByRequestQuery } from '../../queries'
import { ORDER_PARAMETER } from '../../constants'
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

  if (!order) return <OrderSkeleton />

  return (
    <PlacedOrderDetails order={order} requestId={requestId} onRefresh={retry} />
  )
}
