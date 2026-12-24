import {
  Field,
  Float,
  ID,
  Int,
  IntersectionType,
  ObjectType,
  PickType,
  registerEnumType,
} from '@nestjs/graphql'
import {
  CatalogPhoto,
  CatalogProduct,
  ProductSize,
} from '@/modules/catalog/products'
import { AppliedPromoCode } from '@/modules/sales/promo-codes'
import type { cartItems } from './cart.tables'
import { CART_ITEM_STATE } from './cart.constants'

export type CartItemRow = typeof cartItems.$inferSelect

export type NewCartItemRow = typeof cartItems.$inferInsert

export type CartOwner = { userId: string } | { tokenHash: string }

export type CartItemState =
  (typeof CART_ITEM_STATE)[keyof typeof CART_ITEM_STATE]

registerEnumType(CART_ITEM_STATE, { name: 'CartItemState' })

@ObjectType()
export class CartItem extends IntersectionType(
  PickType(CatalogProduct, ['name', 'slug', 'price', 'oldPrice'] as const),
  PickType(ProductSize, ['size'] as const),
) {
  @Field(() => ID)
  sizeId!: string

  @Field()
  color!: string

  @Field(() => CatalogPhoto, { nullable: true })
  photo!: CatalogPhoto | null

  @Field(() => Int)
  quantity!: number

  @Field(() => Int)
  maxQuantity!: number

  @Field(() => CART_ITEM_STATE)
  state!: CartItemState

  @Field(() => Int)
  sum!: number
}

@ObjectType()
export class Cart {
  @Field(() => [CartItem])
  items!: CartItem[]

  @Field(() => Float)
  subtotal!: number

  @Field(() => Float)
  discount!: number

  @Field(() => Float)
  total!: number

  @Field(() => AppliedPromoCode, { nullable: true })
  promoCode!: AppliedPromoCode | null
}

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
