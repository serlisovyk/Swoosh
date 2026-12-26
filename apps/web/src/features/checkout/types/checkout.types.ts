import type { Cart, CartLine } from '@/features/cart'
import type { FormValues } from '@/shared/forms'
import type {
  DeliveryQuery,
  PlacedOrderFieldsFragment,
} from '@/shared/graphql/generated'
import type { CurrentUser } from '@/shared/session'

export type PlacedOrder = PlacedOrderFieldsFragment

export type PlacedOrderItem = PlacedOrder['items'][number]

export type PickupShop = DeliveryQuery['delivery']['shops'][number]

export type FieldMessageByName = Partial<Record<string, string>>

export interface OrderSeen {
  requestId: string
  expectedTotal: number
}

export interface CheckoutContentProps {
  shops: PickupShop[]
}

export interface CheckoutFormProps extends CheckoutContentProps {
  cart: Cart
  user: CurrentUser | undefined
  onPlaced: (requestId: string) => void
}

export interface FieldsProps {
  values: FormValues
  fieldMessages: FieldMessageByName
}

export interface ContactFieldsProps extends FieldsProps {
  user: CurrentUser | undefined
}

export interface ShopChoiceProps extends FieldsProps {
  shops: PickupShop[]
}

export interface OrderLinesProps {
  lines: CartLine[]
}

export interface OrderLineProps {
  line: CartLine
}

export interface PlacedOrderProps {
  order: PlacedOrder
}

export interface OrderItemRowProps {
  item: PlacedOrderItem
}
