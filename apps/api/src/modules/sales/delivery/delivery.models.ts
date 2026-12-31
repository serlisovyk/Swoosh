import { Field, ObjectType } from '@nestjs/graphql'
import { DeliveryPrices, PickupShop } from '@/modules/platform/shop'

@ObjectType()
export class Delivery extends DeliveryPrices {
  @Field(() => [PickupShop], {
    description: 'The shops where an order can be picked up',
  })
  shops!: PickupShop[]
}
