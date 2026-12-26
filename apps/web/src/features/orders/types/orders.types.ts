import type { DeliveryMethod, PaymentMethod } from '@/shared/graphql/generated'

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
