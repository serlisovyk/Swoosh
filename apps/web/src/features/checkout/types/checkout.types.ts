import type { Cart, CartLine } from '@/features/cart'
import type {
  AddressDataFragment,
  DeliveryMethod,
  DeliveryQuery,
  PaymentMethod,
  PlacedOrderFieldsFragment,
} from '@/shared/graphql/generated'
import type { CurrentUser } from '@/shared/session'

export type PlacedOrder = PlacedOrderFieldsFragment

export type Delivery = DeliveryQuery['delivery']

export type PickupShop = Delivery['shops'][number]

export interface OrderSeen {
  requestId: string
  expectedTotal: number
}

export interface AddressValues {
  company: string
  region: string
  city: string
  street: string
  postalCode: string
  house: string
}

export interface DeliveryChoice {
  deliveryMethod?: DeliveryMethod
}

export interface CheckoutValues {
  firstName: string
  lastName: string
  email: string
  phone: string
  createAccount: boolean
  password: string
  comment: string
  deliveryMethod: DeliveryMethod
  address: AddressValues
  saveAddress: boolean
  shopId: string
  paymentMethod: PaymentMethod
  consent: boolean
}

export interface CheckoutContentProps {
  delivery: Delivery
}

export interface CheckoutSource extends CheckoutContentProps {
  cart: Cart
  user: CurrentUser | undefined
}

export interface CheckoutFormProps extends CheckoutSource {
  address: AddressDataFragment | undefined
  onPlaced: (requestId: string) => void
}

export interface OrderSummaryProps {
  cart: Cart
  delivery: Delivery
  deliveryMethod: DeliveryMethod | undefined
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

export interface PlacedOrderDetailsProps extends PlacedOrderProps {
  requestId: string | null
  onRefresh: () => Promise<void>
}
