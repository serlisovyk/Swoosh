import { useLocation } from 'react-router'
import { AppLink } from '@/shared/components'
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
      <AppLink href={ROUTES.ORDER(id)} state={origin} className={styles.link}>
        {number}
      </AppLink>
      <span className={styles.date}>{formatDateTime(createdAt)}</span>
    </>
  )
}
