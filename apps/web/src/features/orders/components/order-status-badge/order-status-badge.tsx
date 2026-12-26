import { Badge } from '@swoosh/ui'
import { ORDER_STATUS_LOOKS } from '../../constants'
import type { OrderStatusBadgeProps } from '../../types'

export function OrderStatusBadge({ status }: OrderStatusBadgeProps) {
  const { LABEL, VARIANT } = ORDER_STATUS_LOOKS[status]

  return <Badge variant={VARIANT}>{LABEL}</Badge>
}
