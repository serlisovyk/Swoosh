import { Field, ID, Int, ObjectType } from '@nestjs/graphql'

@ObjectType()
export class ShopContacts {
  @Field({ description: 'The phone of the shop' })
  phone!: string

  @Field({ description: 'The email of the shop' })
  email!: string
}

@ObjectType()
export class DeliveryPrices {
  @Field(() => Int, { description: 'The price of the courier in whole cents' })
  courierPrice!: number

  @Field(() => Int, {
    description:
      'The total of the items, after the sale and the promo code, from which the courier is free, in whole cents',
  })
  freeCourierFrom!: number
}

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
export class AdminPickupShop extends PickupShop {
  @Field({
    description:
      'False when the shop is closed and takes no orders; it can be opened again',
  })
  isOpen!: boolean
}
