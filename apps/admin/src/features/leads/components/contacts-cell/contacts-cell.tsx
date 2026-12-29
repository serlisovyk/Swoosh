import { HIDDEN_TEXT } from '@/shared/constants'
import { isStaffLead } from '../../utils'
import type { LeadCellProps } from '../../types'
import styles from '@/shared/list/styles/row-cell.module.css'

export function ContactsCell({ lead }: LeadCellProps) {
  if (!isStaffLead(lead)) return HIDDEN_TEXT

  return (
    <>
      <span className={styles.line}>{lead.email}</span>
      {'phone' in lead && (
        <span className={styles.secondary}>{lead.phone}</span>
      )}
    </>
  )
}
