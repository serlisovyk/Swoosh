import { ORDER_STATUS_LABELS_BY_DELIVERY } from '@swoosh/shared'
import { Badge } from '@swoosh/ui'
import { ORDER_STATUS_VARIANTS } from '../../constants'
import type { OrderStatusBadgeProps } from '../../types'

export function OrderStatusBadge({
  status,
  deliveryMethod,
}: OrderStatusBadgeProps) {
  return (
    <Badge variant={ORDER_STATUS_VARIANTS[status]}>
      {ORDER_STATUS_LABELS_BY_DELIVERY[deliveryMethod][status]}
    </Badge>
  )
}
