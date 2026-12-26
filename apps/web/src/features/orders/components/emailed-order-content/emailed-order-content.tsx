'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Breadcrumbs } from '@swoosh/ui'
import { LoadFailure } from '@/shared/components'
import { HOME_LINK } from '@/shared/constants'
import { useOrderByTokenQuery } from '../../queries'
import { ORDER_TOKEN_PARAMETER } from '../../constants'
import { OrderDetailsView } from '../order-details-view'
import { OrderNotFound } from '../order-not-found'
import { OrderSkeleton } from '../order-skeleton'
import styles from './emailed-order-content.module.css'

export function EmailedOrderContent() {
  const searchParams = useSearchParams()

  const token = searchParams.get(ORDER_TOKEN_PARAMETER)

  const { order, isNotFound, errorMessage, retry } = useOrderByTokenQuery(token)

  if (isNotFound) return <OrderNotFound />

  if (!order && errorMessage) {
    return <LoadFailure message={errorMessage} onRetry={retry} />
  }

  if (!order) return <OrderSkeleton />

  return (
    <>
      <Breadcrumbs as={Link} links={[HOME_LINK]} current="Order" />
      <div className={styles.order}>
        <OrderDetailsView
          order={order}
          isInAccount={false}
          proof={{ token }}
          onRefresh={retry}
        />
      </div>
    </>
  )
}
