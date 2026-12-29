import { Link, useLocation } from 'react-router'
import type { ListOrigin } from '@/shared/record'
import { KINDS_BY_TYPENAME, LEAD_KINDS } from '../../constants'
import type { LeadCellProps } from '../../types'
import styles from '@/shared/list/styles/row-cell.module.css'

export function NameCell({ lead }: LeadCellProps) {
  const { __typename, id, name } = lead
  const { search } = useLocation()

  const { toPath } = LEAD_KINDS[KINDS_BY_TYPENAME[__typename]]
  const origin: ListOrigin = { listQuery: search }

  return (
    <Link to={toPath(id)} state={origin} className={styles.link}>
      {name}
    </Link>
  )
}
