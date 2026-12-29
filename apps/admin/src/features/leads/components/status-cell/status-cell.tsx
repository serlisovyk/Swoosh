import { REQUEST_STATUS_LABELS } from '@swoosh/shared'
import { StatusDot } from '@/shared/components'
import { LEAD_STATUS_TONES } from '../../constants'
import type { LeadCellProps } from '../../types'

export function StatusCell({ lead }: LeadCellProps) {
  const { status } = lead

  return (
    <StatusDot tone={LEAD_STATUS_TONES[status]}>
      {REQUEST_STATUS_LABELS[status]}
    </StatusDot>
  )
}
