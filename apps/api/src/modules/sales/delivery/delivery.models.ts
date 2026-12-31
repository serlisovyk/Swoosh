import { Field, Int, ObjectType } from '@nestjs/graphql'
import { PickupShop } from '@/modules/platform/shop'

@ObjectType()
export class Delivery {
  @Field(() => [PickupShop], {
    description: 'The shops where an order can be picked up',
  })
  shops!: PickupShop[]

  @Field(() => Int, { description: 'The price of the courier in whole cents' })
  courierPrice!: number

  @Field(() => Int, {
    description:
      'The total of the cart, in whole cents, from which the courier is free',
  })
  freeCourierFrom!: number
}
