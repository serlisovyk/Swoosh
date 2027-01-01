import type { DeliveryMethod } from '@/modules/sales/delivery'
import type { AppliedPromoCode } from '@/modules/sales/promo-codes'
import type { orderItems, orders } from './orders.tables'
import type {
  OrderSort,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
} from './orders.enums'

export type OrderRow = typeof orders.$inferSelect

export type NewOrderRow = typeof orders.$inferInsert

export type OrderItemRow = typeof orderItems.$inferSelect

export type NewOrderItemRow = typeof orderItems.$inferInsert

export type OrderLine = Omit<NewOrderItemRow, 'orderId'>

export type OrderStatusChange = Pick<
  NewOrderRow,
  'status' | 'statusChangedAt' | 'statusChangedBy' | 'cancellationReason'
>

export interface OrderWithItems {
  order: OrderRow
  items: OrderItemRow[]
}

export interface OrderCharges {
  userId: string | undefined
  promoCode: AppliedPromoCode | null
  promoCodeId: string | null
  deliveryPrice: number
  total: number
}

export interface OrderSums {
  subtotal: number
  discount: number
  total: number
}

export interface OrderTotals {
  count: number
  total: number
}

export interface OrderDayTotals extends OrderTotals {
  day: string
}

export interface OrderSummary {
  orderCount: number
  leftOutOrderCount: number
  orderTotal: number
}

export interface StatusGuard {
  sources: OrderStatus[]
  barredPaymentStatuses: PaymentStatus[]
}

export interface OrderProof {
  orderId?: string | null
  token?: string | null
  requestId?: string | null
}

export interface OrderFilter {
  status?: OrderStatus | null
  search?: string | null
  number?: number | null
  paymentStatus?: PaymentStatus | null
  paymentMethod?: PaymentMethod | null
  deliveryMethod?: DeliveryMethod | null
}

export interface OrderListQuery extends OrderFilter {
  sort?: OrderSort | null
}
