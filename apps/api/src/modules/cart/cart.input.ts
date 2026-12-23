import { Field, ID, InputType, Int } from '@nestjs/graphql'
import { IsInt, IsUUID, Max, Min } from 'class-validator'
import { CART_ITEM_QUANTITY_MAX } from '@swoosh/shared'

@InputType()
export class CartItemInput {
  @Field(() => ID)
  @IsUUID()
  sizeId!: string
}

@InputType()
export class CartItemQuantityInput extends CartItemInput {
  @Field(() => Int)
  @IsInt()
  @Min(1)
  @Max(CART_ITEM_QUANTITY_MAX)
  quantity!: number
}
