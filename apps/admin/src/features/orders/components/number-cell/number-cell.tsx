import { Link, useLocation } from 'react-router'
import { ROUTES } from '@/shared/config'
import type { ListOrigin } from '@/shared/record'
import { formatDateTime } from '@/shared/utils'
import type { NumberCellProps } from '../../types'
import styles from '@/shared/list/styles/row-cell.module.css'

export function NumberCell({ order, isFromList = false }: NumberCellProps) {
  const { id, number, createdAt } = order
  const { search } = useLocation()

  const origin: ListOrigin | undefined = isFromList
    ? { listQuery: search }
    : undefined

  return (
    <>
      <Link to={ROUTES.ORDER(id)} state={origin} className={styles.link}>
        {number}
      </Link>
      <span className={styles.date}>{formatDateTime(createdAt)}</span>
    </>
  )
}
