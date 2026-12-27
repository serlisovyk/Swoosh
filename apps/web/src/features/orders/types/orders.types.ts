import type { ComponentProps } from 'react'
import type { Badge, Icon } from '@swoosh/ui'
import type {
  DeliveryMethod,
  MyOrdersQuery,
  OrderPageFieldsFragment,
  OrderStatus,
  PayOrderInput,
  PaymentMethod,
  PaymentStatus,
} from '@/shared/graphql/generated'
import type { RoutePageProps } from '@/shared/types'
import type { PAYMENT_STATE } from '../constants'

export type ListedOrder = MyOrdersQuery['myOrders']['items'][number]

export type DetailedOrder = OrderPageFieldsFragment

export type OrderAddress = NonNullable<DetailedOrder['address']>

export type PaymentState = (typeof PAYMENT_STATE)[keyof typeof PAYMENT_STATE]

export interface OrderTableItem {
  name: string
  slug: string
  productSlug?: string | null
  color: string
  size: number
  quantity: number
  sum: number
}

export interface OrderShop {
  name: string
}

export interface OrderTableContent {
  items: OrderTableItem[]
  subtotal: number
  discount: number
  promoCode: string | null
  promoDiscount: number
  deliveryPrice: number
  deliveryMethod: DeliveryMethod
  shop: OrderShop | null
  paymentMethod: PaymentMethod
  paymentStatus?: PaymentStatus | null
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

export interface AccountOrderProps {
  params: RoutePageProps<'ACCOUNT_ORDER'>['params']
}

export interface PayableOrder {
  status: OrderStatus
  paymentStatus?: PaymentStatus | null
}

export interface PaymentNotice {
  ICON: ComponentProps<typeof Icon>['name']
  TEXT: string
}

export interface PayOrderProps {
  proof: PayOrderInput
  onRefresh: () => Promise<void>
}

export interface OrderPaymentProps extends PayOrderProps {
  order: PayableOrder
}

export interface PaymentReturnProps {
  isFromSuccess: boolean
}

export interface OrderDetailsViewProps extends PayOrderProps {
  order: DetailedOrder
  isInAccount: boolean
}

export interface OrderRecipientProps {
  order: DetailedOrder
}

export interface OrderNotFoundProps {
  headingLevel?: 1 | 3
}
