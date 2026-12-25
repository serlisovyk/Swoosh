import { Field, ID, InputType, Int } from '@nestjs/graphql'
import { IsInt, IsUUID, Max, Min } from 'class-validator'
import { CART_ITEM_QUANTITY_MAX } from '@swoosh/shared'

@InputType()
export class CartItemInput {
  @Field(() => ID, { description: 'The UUID of the size' })
  @IsUUID()
  sizeId!: string
}

@InputType()
export class CartItemQuantityInput extends CartItemInput {
  @Field(() => Int, {
    description:
      'Pairs of the size: how many to add in addToCart, the new number of them in changeCartItem',
  })
  @IsInt()
  @Min(1)
  @Max(CART_ITEM_QUANTITY_MAX)
  quantity!: number
}
