import type { ComponentProps } from 'react'
import type { Badge } from '@swoosh/ui'
import type {
  DeliveryMethod,
  MyOrdersQuery,
  OrderStatus,
  PaymentMethod,
} from '@/shared/graphql/generated'

export type ListedOrder = MyOrdersQuery['myOrders']['items'][number]

export interface OrderTableItem {
  name: string
  slug: string
  color: string
  size: number
  quantity: number
  sum: number
}

export interface OrderTableContent {
  items: OrderTableItem[]
  subtotal: number
  discount: number
  promoCode: string | null
  promoDiscount: number
  deliveryPrice: number
  deliveryMethod: DeliveryMethod
  shop: { name: string } | null
  paymentMethod: PaymentMethod
  total: number
}

export interface OrderTableProps {
  order: OrderTableContent
}

export interface OrderItemRowProps {
  item: OrderTableItem
}

export interface OrderStatusLook {
  LABEL: string
  VARIANT: ComponentProps<typeof Badge>['variant']
}

export interface OrderStatusBadgeProps {
  status: OrderStatus
}

export interface OrderHistoryListProps {
  orders: ListedOrder[]
}

export interface OrderHistoryItemProps {
  order: ListedOrder
}
