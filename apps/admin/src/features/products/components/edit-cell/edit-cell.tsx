import { Link, useLocation } from 'react-router'
import { ROUTES } from '@/shared/config'
import type { ListOrigin } from '@/shared/record'
import { useIsGuest } from '@/shared/session'
import type { ProductCellProps } from '../../types'
import styles from '@/shared/list/styles/row-cell.module.css'

export function EditCell({ product }: ProductCellProps) {
  const { id, name } = product
  const { search } = useLocation()
  const isGuest = useIsGuest()

  const origin: ListOrigin = { listQuery: search }
  const label = isGuest ? 'View' : 'Edit'

  return (
    <Link
      to={ROUTES.PRODUCT(id)}
      state={origin}
      aria-label={`${label} ${name}`}
      className={styles.link}
    >
      {label}
    </Link>
  )
}
