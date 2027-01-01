import { Field, Float, Int, ObjectType } from '@nestjs/graphql'
import { User } from '@/modules/identity/users'

@ObjectType()
export class Customer extends User {
  @Field(() => Int, {
    description: 'Every order of the account, as many as customerOrders has',
  })
  orderCount!: number

  @Field(() => Int, {
    description:
      'How many of the orders the sum leaves out: the cancelled ones and those whose money is returned or being returned',
  })
  leftOutOrderCount!: number

  @Field(() => Float, {
    description:
      'What the other orders cost together, delivery included, in whole cents',
  })
  orderTotal!: number
}
