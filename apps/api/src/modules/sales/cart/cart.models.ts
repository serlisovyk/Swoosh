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
  @Field(() => ID, {
    description: 'The UUID of the size, which the operations of the cart take',
  })
  sizeId!: string

  @Field({ description: 'The name of the color' })
  color!: string

  @Field(() => CatalogPhoto, {
    nullable: true,
    description: 'The main photo of the product; null when it has none',
  })
  photo!: CatalogPhoto | null

  @Field(() => Int, { description: 'How many pairs of this size' })
  quantity!: number

  @Field(() => Int, {
    description:
      'How many pairs can be bought now: 0 when the size is sold out or withdrawn',
  })
  maxQuantity!: number

  @Field(() => CART_ITEM_STATE, {
    description: 'Whether the quantity can be bought now',
  })
  state!: CartItemState

  @Field(() => Int, {
    description:
      'The price times the quantity, but not more than maxQuantity, in whole cents',
  })
  sum!: number
}

@ObjectType()
export class Cart {
  @Field(() => [CartItem], {
    description: 'The lines, in the order they were added',
  })
  items!: CartItem[]

  @Field(() => Float, {
    description:
      'What the items cost without the sale and the promo code, in whole cents',
  })
  subtotal!: number

  @Field(() => Float, {
    description:
      'What the sale prices take off, without the promo code, in whole cents',
  })
  discount!: number

  @Field(() => Float, {
    description:
      'What the items cost after the sale and the promo code, without delivery, in whole cents',
  })
  total!: number

  @Field(() => AppliedPromoCode, {
    nullable: true,
    description:
      'The promo code of the cart, also when it takes nothing off; null when there is none',
  })
  promoCode!: AppliedPromoCode | null
}
