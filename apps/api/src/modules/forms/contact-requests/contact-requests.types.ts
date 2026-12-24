import { Field, ID, ObjectType } from '@nestjs/graphql'
import { createPageType } from '@/common/pagination'

@ObjectType()
export class ContactRequest {
  @Field(() => ID)
  id!: string

  @Field()
  name!: string

  @Field()
  email!: string

  @Field()
  message!: string

  @Field()
  createdAt!: Date
}

@ObjectType()
export class ContactRequestsPage extends createPageType(ContactRequest) {}
