import { ORDER_STATUS_LABELS } from '@swoosh/shared'
import { Badge } from '@swoosh/ui'
import { ORDER_STATUS_VARIANTS } from '../../constants'
import type { OrderStatusBadgeProps } from '../../types'

export function OrderStatusBadge({ status }: OrderStatusBadgeProps) {
  return (
    <Badge variant={ORDER_STATUS_VARIANTS[status]}>
      {ORDER_STATUS_LABELS[status]}
    </Badge>
  )
}
