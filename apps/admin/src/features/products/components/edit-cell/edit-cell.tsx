import { useLocation } from 'react-router'
import { AppLink } from '@/shared/components'
import { ROUTES } from '@/shared/config'
import type { ListOrigin } from '@/shared/record'
import { useIsGuest } from '@/shared/session'
import type { ProductCellProps } from '../../types'
import styles from './edit-cell.module.css'

export function EditCell({ product }: ProductCellProps) {
  const { id, name } = product
  const { search } = useLocation()
  const isGuest = useIsGuest()

  const origin: ListOrigin = { listQuery: search }
  const label = isGuest ? 'View' : 'Edit'

  return (
    <AppLink
      href={ROUTES.PRODUCT(id)}
      state={origin}
      aria-label={`${label} ${name}`}
      className={styles.link}
    >
      {label}
    </AppLink>
  )
}
