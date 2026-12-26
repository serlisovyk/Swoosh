import type { OrderHistoryListProps } from '../../../types'
import { OrderHistoryItem } from './order-history-item'
import styles from './order-history-list.module.css'

export function OrderHistoryList({ orders }: OrderHistoryListProps) {
  return (
    <div className={styles.history}>
      <div className={styles.columns} aria-hidden="true">
        <span>Number</span>
        <span>Date</span>
        <span>Status</span>
        <span>Total</span>
      </div>
      <ul className={styles.list}>
        {orders.map((order) => (
          <OrderHistoryItem key={order.id} order={order} />
        ))}
      </ul>
    </div>
  )
}
