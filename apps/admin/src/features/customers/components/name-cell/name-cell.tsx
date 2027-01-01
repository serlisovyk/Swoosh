import { Link, useLocation } from 'react-router'
import { ROUTES } from '@/shared/config'
import type { ListOrigin } from '@/shared/record'
import type { CustomerCellProps } from '../../types'
import styles from '@/shared/list/styles/row-cell.module.css'

export function NameCell({ customer }: CustomerCellProps) {
  const { id, name, email } = customer
  const { search } = useLocation()

  const origin: ListOrigin = { listQuery: search }

  return (
    <Link to={ROUTES.CUSTOMER(id)} state={origin} className={styles.link}>
      {name ?? email}
    </Link>
  )
}
