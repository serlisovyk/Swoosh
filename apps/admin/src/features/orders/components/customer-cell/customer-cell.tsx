import type { OrderCellProps } from '../../types'
import styles from '../../styles/order-cell.module.css'

export function CustomerCell({ order }: OrderCellProps) {
  const { firstName, lastName, email } = order

  return (
    <>
      <span className={styles.line}>
        {firstName} {lastName}
      </span>
      <span className={styles.secondary}>{email}</span>
    </>
  )
}
