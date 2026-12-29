import { Link, useLocation } from 'react-router'
import { ROUTES } from '@/shared/config'
import { formatDateTime } from '@/shared/utils'
import type { ListOrigin, OrderCellProps } from '../../types'
import styles from '../../styles/order-cell.module.css'

export function NumberCell({ order }: OrderCellProps) {
  const { id, number, createdAt } = order
  const { search } = useLocation()

  const origin: ListOrigin = { listQuery: search }

  return (
    <>
      <Link to={ROUTES.ORDER(id)} state={origin} className={styles.link}>
        {number}
      </Link>
      <span className={styles.date}>{formatDateTime(createdAt)}</span>
    </>
  )
}
