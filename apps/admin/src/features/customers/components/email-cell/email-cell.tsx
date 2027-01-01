import type { CustomerCellProps } from '../../types'
import styles from '@/shared/list/styles/row-cell.module.css'

export function EmailCell({ customer }: CustomerCellProps) {
  const { email, emailConfirmedAt } = customer

  return (
    <>
      <span className={styles.line}>{email}</span>
      {!emailConfirmedAt && (
        <span className={styles.secondary}>Not confirmed</span>
      )}
    </>
  )
}
