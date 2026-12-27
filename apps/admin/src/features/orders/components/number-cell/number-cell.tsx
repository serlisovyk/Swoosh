import { formatDateTime } from '../../utils'
import type { OrderCellProps } from '../../types'
import styles from '../../styles/order-cell.module.css'

export function NumberCell({ order }: OrderCellProps) {
  const { number, createdAt } = order

  return (
    <>
      <span className={styles.strong}>{number}</span>
      <span className={styles.date}>{formatDateTime(createdAt)}</span>
    </>
  )
}
