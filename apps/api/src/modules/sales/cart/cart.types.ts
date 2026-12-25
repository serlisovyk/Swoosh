import type { cartItems } from './cart.tables'
import type { Cart } from './cart.models'

export type CartItemRow = typeof cartItems.$inferSelect

export type NewCartItemRow = typeof cartItems.$inferInsert

export type CartOwner = { userId: string } | { tokenHash: string }

export interface Visitor {
  userId: string | undefined
  token: string | undefined
}

export interface OpenedCart {
  cartId: string
  owner: CartOwner
  token?: string
}

export interface CartAnswer {
  cart: Cart
  token?: string
}

export interface TakenCart {
  cart: Cart
  promoCodeId: string | null
  productIdBySizeId: Map<string, string>
}
