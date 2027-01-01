import { useLocation } from 'react-router'
import { AppLink } from '@/shared/components'
import { HIDDEN_TEXT } from '@/shared/constants'
import type { ListOrigin } from '@/shared/record'
import { isStaffLead } from '../../utils'
import { LEAD_KINDS } from '../../constants'
import type { NameCellProps } from '../../types'
import styles from '@/shared/list/styles/row-cell.module.css'

export function NameCell({ kind, lead }: NameCellProps) {
  const { search } = useLocation()

  if (!isStaffLead(lead)) return HIDDEN_TEXT

  const { id, name } = lead
  const { toPath } = LEAD_KINDS[kind]
  const origin: ListOrigin = { listQuery: search }

  return (
    <AppLink href={toPath(id)} state={origin} className={styles.link}>
      {name}
    </AppLink>
  )
}
