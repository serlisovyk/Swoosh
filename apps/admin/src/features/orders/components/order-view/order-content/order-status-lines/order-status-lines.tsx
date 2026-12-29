import { formatDateTime } from '@/shared/utils'
import { isStaffOrder, toStatusChange } from '../../../../utils'
import type { OrderPartProps } from '../../../../types'
import { StatusCell } from '../../../status-cell'
import styles from './order-status-lines.module.css'

export function OrderStatusLines({ order }: OrderPartProps) {
  const { createdAt } = order

  return (
    <div className={styles.lines}>
      <p className={styles.current}>
        <StatusCell order={order} />
        <span className={styles.time}>{formatDateTime(createdAt)}</span>
      </p>
      {isStaffOrder(order) && order.statusChangedAt && (
        <p className={styles.change}>
          {toStatusChange(order, order.statusChangedAt, order.statusChangedBy)}
        </p>
      )}
    </div>
  )
}
