import type { CartFieldsFragment } from '@/shared/graphql/generated'

export type Cart = CartFieldsFragment

export type CartLine = Cart['items'][number]

export type PromoCode = NonNullable<Cart['promoCode']>

export interface CartLinesProps {
  lines: CartLine[]
}

export interface CartLineProps {
  line: CartLine
}

export interface CartSummaryProps {
  cart: Cart
}

export interface CartPromoCodeProps {
  promoCode: PromoCode
}

export interface CartUnavailableProps {
  message: string
  onRetry: () => Promise<void>
}

export interface SizeToAdd {
  id: string
  stock: number
}

export interface AddToCartProps {
  size: SizeToAdd | undefined
  onSizeMissing: () => void
}
