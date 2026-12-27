import { formatDateTime, toStatusChange } from '../../../../utils'
import type { OrderPartProps } from '../../../../types'
import { StatusCell } from '../../../status-cell'
import styles from './order-status-lines.module.css'

export function OrderStatusLines({ order }: OrderPartProps) {
  const { status, createdAt, statusChangedAt, statusChangedBy } = order

  return (
    <div className={styles.lines}>
      <p className={styles.current}>
        <StatusCell order={order} />
        <span className={styles.time}>{formatDateTime(createdAt)}</span>
      </p>
      {statusChangedAt && (
        <p className={styles.change}>
          {toStatusChange(status, statusChangedAt, statusChangedBy)}
        </p>
      )}
    </div>
  )
}
