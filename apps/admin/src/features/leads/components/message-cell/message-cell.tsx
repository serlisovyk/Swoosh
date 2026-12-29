import { HIDDEN_TEXT } from '@/shared/constants'
import { isStaffLead } from '../../utils'
import type { LeadCellProps } from '../../types'
import styles from './message-cell.module.css'
import rowStyles from '@/shared/list/styles/row-cell.module.css'

export function MessageCell({ lead }: LeadCellProps) {
  if (!isStaffLead(lead)) return HIDDEN_TEXT

  const { message } = lead

  if (!message) {
    return <span className={rowStyles.secondary}>No message</span>
  }

  return <span className={styles.message}>{message}</span>
}
