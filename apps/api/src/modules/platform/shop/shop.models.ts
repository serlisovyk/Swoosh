import { Field, ID, ObjectType } from '@nestjs/graphql'

@ObjectType()
export class ShopContacts {
  @Field({ description: 'The phone of the shop' })
  phone!: string

  @Field({ description: 'The email of the shop' })
  email!: string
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
