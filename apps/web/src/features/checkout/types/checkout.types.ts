import type { PlacedOrderFieldsFragment } from '@/shared/graphql/generated'

export type PlacedOrder = PlacedOrderFieldsFragment

export type PlacedOrderItem = PlacedOrder['items'][number]

export interface PlacedOrderProps {
  order: PlacedOrder
}

export interface OrderItemRowProps {
  item: PlacedOrderItem
}
