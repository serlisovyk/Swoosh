import { ORDER_STATUS_LABELS_BY_DELIVERY } from '@swoosh/shared'
import { StatusDot } from '@/shared/components'
import { ORDER_STATUS_TONES } from '../../constants'
import type { StatusCellProps } from '../../types'

export function StatusCell({ order }: StatusCellProps) {
  const { status, deliveryMethod } = order

  return (
    <StatusDot tone={ORDER_STATUS_TONES[status]}>
      {ORDER_STATUS_LABELS_BY_DELIVERY[deliveryMethod][status]}
    </StatusDot>
  )
}
