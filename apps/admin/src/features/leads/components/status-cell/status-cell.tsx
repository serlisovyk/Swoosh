import { REQUEST_STATUS_LABELS } from '@swoosh/shared'
import { StatusDot } from '@/shared/components'
import { LEAD_STATUS_TONES } from '../../constants'
import type { LeadCellProps } from '../../types'
import styles from './status-cell.module.css'

export function StatusCell({ lead }: LeadCellProps) {
  const { status } = lead

  return (
    <span className={styles.status}>
      <StatusDot tone={LEAD_STATUS_TONES[status]}>
        {REQUEST_STATUS_LABELS[status]}
      </StatusDot>
    </span>
  )
}
