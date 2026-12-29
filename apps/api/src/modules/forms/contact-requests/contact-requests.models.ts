import { Field, ID, ObjectType } from '@nestjs/graphql'
import {
  NotedRequestModel,
  REQUEST_STATUS,
  RequestsPageModel,
  type RequestStatus,
} from '@/modules/forms/requests'

@ObjectType()
export class ContactRequest extends NotedRequestModel {
  @Field(() => ID, { description: 'The UUID of the message' })
  id!: string

  @Field({ description: 'The name of the sender' })
  name!: string

  @Field({ description: 'The email address to answer to' })
  email!: string

  @Field({ description: 'The text of the message' })
  message!: string

  @Field(() => REQUEST_STATUS, {
    description: 'Where the work on the message stands',
  })
  status!: RequestStatus

  @Field({ description: 'When the message was sent' })
  createdAt!: Date
}

@ObjectType()
export class ContactRequestsPage extends RequestsPageModel {
  @Field(() => [ContactRequest], {
    description: 'The messages of this page, the newest first',
  })
  items!: ContactRequest[]
}
