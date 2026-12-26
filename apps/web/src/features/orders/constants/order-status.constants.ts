import { OrderStatus } from '@/shared/graphql/generated'
import type { OrderStatusLook } from '../types'

export const ORDER_STATUS_LOOKS: Record<OrderStatus, OrderStatusLook> = {
  [OrderStatus.PROCESSING]: { LABEL: 'Processing', VARIANT: 'orangeOutline' },
  [OrderStatus.COMPLETED]: { LABEL: 'Completed', VARIANT: 'greenOutline' },
  [OrderStatus.CANCELLED]: { LABEL: 'Cancelled', VARIANT: 'redOutline' },
}
