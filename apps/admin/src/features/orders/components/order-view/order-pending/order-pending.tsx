import { LoadFailure } from '@swoosh/ui'
import { Page } from '@/shared/components'
import type { OrderPendingProps } from '../../../types'
import { OrderSkeleton } from './order-skeleton'
import styles from './order-pending.module.css'

export function OrderPending({ errorMessage, onRetry }: OrderPendingProps) {
  return (
    <Page heading="Order" className={styles.heading}>
      {errorMessage ? (
        <LoadFailure message={errorMessage} onRetry={onRetry} />
      ) : (
        <OrderSkeleton />
      )}
    </Page>
  )
}
