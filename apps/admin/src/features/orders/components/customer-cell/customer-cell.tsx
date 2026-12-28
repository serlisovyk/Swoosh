import { isStaffOrder } from '../../utils'
import { HIDDEN_TEXT } from '../../constants'
import type { OrderCellProps } from '../../types'
import styles from '../../styles/order-cell.module.css'

export function CustomerCell({ order }: OrderCellProps) {
  if (!isStaffOrder(order)) return HIDDEN_TEXT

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
