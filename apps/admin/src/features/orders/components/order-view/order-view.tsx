import { useRef } from 'react'
import { ROUTES } from '@/shared/config'
import { Logo } from '@/shared/layout'
import { RecordNotFound, RecordPending, RecordView } from '@/shared/record'
import { useIsGuest } from '@/shared/session'
import { useOrder } from '../../hooks'
import type { OrderViewProps } from '../../types'
import { OrderContent } from './order-content'
import styles from './order-view.module.css'

export function OrderView({ id }: OrderViewProps) {
  const viewRef = useRef<HTMLDivElement>(null)
  const isGuest = useIsGuest()
  const { order, isNotFound, errorMessage, retry } = useOrder(id, isGuest)

  async function handleRetry() {
    viewRef.current?.focus()
    await retry()
  }

  if (isNotFound) {
    return (
      <RecordNotFound
        heading="Order not found"
        href={ROUTES.ORDERS}
        linkLabel="Go to orders"
      />
    )
  }

  return (
    <RecordView ref={viewRef} listPath={ROUTES.ORDERS} label="Back to orders">
      {order && (
        <>
          <div className={styles.letterhead}>
            <Logo />
          </div>
          <OrderContent order={order} />
        </>
      )}
      {!order && (
        <RecordPending
          heading="Order"
          errorMessage={errorMessage}
          onRetry={handleRetry}
        />
      )}
    </RecordView>
  )
}
