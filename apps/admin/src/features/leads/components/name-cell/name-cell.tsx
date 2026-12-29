import { Link, useLocation } from 'react-router'
import { HIDDEN_TEXT } from '@/shared/constants'
import type { ListOrigin } from '@/shared/record'
import { isStaffLead } from '../../utils'
import { KINDS_BY_TYPENAME, LEAD_KINDS } from '../../constants'
import type { LeadCellProps } from '../../types'
import styles from '@/shared/list/styles/row-cell.module.css'

export function NameCell({ lead }: LeadCellProps) {
  const { search } = useLocation()

  if (!isStaffLead(lead)) return HIDDEN_TEXT

  const { __typename, id, name } = lead
  const { toPath } = LEAD_KINDS[KINDS_BY_TYPENAME[__typename]]
  const origin: ListOrigin = { listQuery: search }

  return (
    <Link to={toPath(id)} state={origin} className={styles.link}>
      {name}
    </Link>
  )
}
