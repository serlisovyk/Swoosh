import { useRef } from 'react'
import { Page } from '@/shared/components'
import { useAdminOrderQuery } from '../../queries'
import type { OrderViewProps } from '../../types'
import { BackLink } from './back-link'
import { OrderNotFound } from './order-not-found'
import { OrderPending } from './order-pending'
import styles from './order-view.module.css'

export function OrderView({ id }: OrderViewProps) {
  const viewRef = useRef<HTMLDivElement>(null)
  const { order, isNotFound, errorMessage, retry } = useAdminOrderQuery(id)

  async function handleRetry() {
    viewRef.current?.focus()
    await retry()
  }

  if (isNotFound) return <OrderNotFound />

  return (
    <div ref={viewRef} tabIndex={-1} className={styles.view}>
      <BackLink />
      {order && <Page heading={`Order ${order.number}`} />}
      {!order && (
        <OrderPending errorMessage={errorMessage} onRetry={handleRetry} />
      )}
    </div>
  )
}
