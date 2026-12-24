import { Field, ID, Int, ObjectType, registerEnumType } from '@nestjs/graphql'
import { DELIVERY_METHOD } from './delivery.constants'

export type DeliveryMethod =
  (typeof DELIVERY_METHOD)[keyof typeof DELIVERY_METHOD]

registerEnumType(DELIVERY_METHOD, { name: 'DeliveryMethod' })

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
