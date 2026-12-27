import { LoadFailure } from '@swoosh/ui'
import { NothingFound } from '@/shared/list'
import type { OrderNoticeProps } from '../../../types'
import styles from './order-notice.module.css'

export function OrderNotice({
  errorMessage,
  hasNoOrders,
  onRetry,
  onClear,
}: OrderNoticeProps) {
  if (errorMessage) {
    return (
      <div className={styles.failure}>
        <LoadFailure message={errorMessage} onRetry={onRetry} />
      </div>
    )
  }

  if (hasNoOrders) return <p>No orders yet</p>

  return (
    <NothingFound
      message="No orders match"
      clearLabel="Clear search and filters"
      onClear={onClear}
    />
  )
}
