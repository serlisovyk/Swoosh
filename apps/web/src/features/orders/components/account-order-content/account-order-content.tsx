'use client'

import { use } from 'react'
import { LoadFailure } from '@/shared/components'
import { useMyOrderQuery } from '../../queries'
import type { AccountOrderProps } from '../../types'
import { OrderDetailsView } from '../order-details-view'
import { OrderNotFound } from '../order-not-found'
import { OrderSkeleton } from '../order-skeleton'

export function AccountOrderContent({ params }: AccountOrderProps) {
  const { id } = use(params)

  const { order, isNotFound, errorMessage, retry } = useMyOrderQuery(id)

  if (isNotFound) return <OrderNotFound headingLevel={3} />

  if (!order && errorMessage) {
    return <LoadFailure message={errorMessage} onRetry={retry} />
  }

  if (!order) return <OrderSkeleton />

  return (
    <OrderDetailsView
      order={order}
      isInAccount
      proof={{ orderId: order.id }}
      onRefresh={retry}
    />
  )
}
