import { Field, ID, ObjectType } from '@nestjs/graphql'
import {
  NotedRequestModel,
  REQUEST_STATUS,
  RequestsPageModel,
  type RequestStatus,
} from '@/modules/forms/requests'

@ObjectType()
export class IndividualOrder extends NotedRequestModel {
  @Field(() => ID, { description: 'The UUID of the request' })
  id!: string

  @Field({ description: 'The name of the sender' })
  name!: string

  @Field({ description: 'The phone number, digits only' })
  phone!: string

  @Field({ description: 'The email address to answer to' })
  email!: string

  @Field(() => String, {
    nullable: true,
    description: 'The text of the sender; null when none was written',
  })
  message!: string | null

  @Field(() => REQUEST_STATUS, {
    description: 'Where the work on the request stands',
  })
  status!: RequestStatus

  @Field({ description: 'When the request was sent' })
  createdAt!: Date
}

@ObjectType()
export class IndividualOrdersPage extends RequestsPageModel {
  @Field(() => [IndividualOrder], {
    description: 'The requests of this page, the newest first',
  })
  items!: IndividualOrder[]
}
