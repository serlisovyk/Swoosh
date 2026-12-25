import { Field, ID, ObjectType } from '@nestjs/graphql'
import { PageModel } from '@/common/pagination'
import {
  INDIVIDUAL_ORDER_STATUS,
  type IndividualOrderStatus,
} from './individual-orders.enums'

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
