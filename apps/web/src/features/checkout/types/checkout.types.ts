import type { Cart, CartLine } from '@/features/cart'
import type {
  DeliveryQuery,
  PaymentMethod,
  PlacedOrderFieldsFragment,
} from '@/shared/graphql/generated'
import type { CurrentUser } from '@/shared/session'

export type PlacedOrder = PlacedOrderFieldsFragment

export type PlacedOrderItem = PlacedOrder['items'][number]

export type PickupShop = DeliveryQuery['delivery']['shops'][number]

export interface OrderSeen {
  requestId: string
  expectedTotal: number
}

export interface CheckoutValues {
  firstName: string
  lastName: string
  email: string
  phone: string
  createAccount: boolean
  password: string
  comment: string
  shopId: string
  paymentMethod: PaymentMethod
  consent: boolean
}

export interface CheckoutContentProps {
  shops: PickupShop[]
}

export interface CheckoutSource extends CheckoutContentProps {
  cart: Cart
  user: CurrentUser | undefined
}

export interface CheckoutFormProps extends CheckoutSource {
  onPlaced: (requestId: string) => void
}

export interface OrderSummaryProps {
  cart: Cart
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
