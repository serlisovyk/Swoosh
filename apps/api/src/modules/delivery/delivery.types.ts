import { Field, ID, Int, ObjectType } from '@nestjs/graphql'
import type { DELIVERY_METHOD } from './delivery.constants'

export type DeliveryMethod =
  (typeof DELIVERY_METHOD)[keyof typeof DELIVERY_METHOD]

@ObjectType()
export class PickupShop {
  @Field(() => ID)
  id!: string

  @Field()
  name!: string

  @Field()
  address!: string

  @Field()
  openingHours!: string
}

@ObjectType()
export class Delivery {
  @Field(() => [PickupShop])
  shops!: PickupShop[]

  @Field(() => Int)
  courierPrice!: number

  @Field(() => Int)
  freeCourierFrom!: number
}
