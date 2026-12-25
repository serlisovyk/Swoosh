import { Field, ID, Int, ObjectType } from '@nestjs/graphql'

@ObjectType()
export class PickupShop {
  @Field(() => ID, {
    description: 'The id of the shop, which an order takes as shopId',
  })
  id!: string

  @Field({ description: 'The name of the shop' })
  name!: string

  @Field({ description: 'The street address of the shop' })
  address!: string

  @Field({ description: 'When the shop is open, as a text to show' })
  openingHours!: string
}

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
