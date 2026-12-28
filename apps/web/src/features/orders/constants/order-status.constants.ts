import { OrderStatus } from '@/shared/graphql/generated'
import type { OrderStatusVariant } from '../types'

export const ORDER_STATUS_VARIANTS: Record<OrderStatus, OrderStatusVariant> = {
  [OrderStatus.PROCESSING]: 'orangeOutline',
  [OrderStatus.SENT]: 'blueOutline',
  [OrderStatus.COMPLETED]: 'greenOutline',
  [OrderStatus.CANCELLED]: 'redOutline',
}
