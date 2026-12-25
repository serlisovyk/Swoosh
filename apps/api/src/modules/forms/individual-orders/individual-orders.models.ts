import { Field, ID, ObjectType } from '@nestjs/graphql'
import { PageModel } from '@/common/pagination'
import { INDIVIDUAL_ORDER_STATUS } from './individual-orders.constants'
import type { IndividualOrderStatus } from './individual-orders.types'

@ObjectType()
export class IndividualOrder {
  @Field(() => ID)
  id!: string

  @Field()
  name!: string

  @Field()
  phone!: string

  @Field()
  email!: string

  @Field(() => String, { nullable: true })
  message!: string | null

  @Field(() => INDIVIDUAL_ORDER_STATUS)
  status!: IndividualOrderStatus

  @Field()
  createdAt!: Date
}

@ObjectType()
export class IndividualOrdersPage extends PageModel {
  @Field(() => [IndividualOrder])
  items!: IndividualOrder[]
}
