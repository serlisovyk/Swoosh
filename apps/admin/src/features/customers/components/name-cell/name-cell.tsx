import { useLocation } from 'react-router'
import { AppLink } from '@/shared/components'
import { ROUTES } from '@/shared/config'
import type { ListOrigin } from '@/shared/record'
import type { CustomerCellProps } from '../../types'
import styles from '@/shared/list/styles/row-cell.module.css'

export function NameCell({ customer }: CustomerCellProps) {
  const { id, name, email } = customer
  const { search } = useLocation()

  const origin: ListOrigin = { listQuery: search }

  return (
    <AppLink href={ROUTES.CUSTOMER(id)} state={origin} className={styles.link}>
      {name ?? email}
    </AppLink>
  )
}
