import { useRef } from 'react'
import { useIsGuest } from '@/shared/session'
import { useOrder } from '../../hooks'
import type { OrderViewProps } from '../../types'
import { BackLink } from './back-link'
import { OrderContent } from './order-content'
import { OrderNotFound } from './order-not-found'
import { OrderPending } from './order-pending'
import styles from './order-view.module.css'

export function OrderView({ id }: OrderViewProps) {
  const viewRef = useRef<HTMLDivElement>(null)
  const isGuest = useIsGuest()
  const { order, isNotFound, errorMessage, retry } = useOrder(id, isGuest)

  async function handleRetry() {
    viewRef.current?.focus()
    await retry()
  }

  if (isNotFound) return <OrderNotFound />

  return (
    <div ref={viewRef} tabIndex={-1} className={styles.view}>
      <BackLink />
      {order && <OrderContent order={order} />}
      {!order && (
        <OrderPending errorMessage={errorMessage} onRetry={handleRetry} />
      )}
    </div>
  )
}
