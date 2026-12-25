import {
  Field,
  Float,
  ID,
  Int,
  IntersectionType,
  ObjectType,
  PickType,
} from '@nestjs/graphql'
import {
  CatalogPhoto,
  CatalogProduct,
  ProductSize,
} from '@/modules/catalog/products'
import { AppliedPromoCode } from '@/modules/sales/promo-codes'
import { CART_ITEM_STATE, type CartItemState } from './cart.enums'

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
