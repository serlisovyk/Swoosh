import { ORDER_STATUS_LABELS } from '@swoosh/shared'
import type { StatusCellProps } from '../../types'
import styles from './status-cell.module.css'

export function StatusCell({ order }: StatusCellProps) {
  const { status } = order

  return (
    <span className={styles.status} data-status={status}>
      {ORDER_STATUS_LABELS[status]}
    </span>
  )
}
