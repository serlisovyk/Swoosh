import { Field, ID, ObjectType } from '@nestjs/graphql'
import { createPageType } from '@/common/pagination'

@ObjectType()
export class NewsletterSubscription {
  @Field(() => ID)
  id!: string

  @Field()
  email!: string

  @Field()
  createdAt!: Date
}

@ObjectType()
export class NewsletterSubscriptionsPage extends createPageType(
  NewsletterSubscription,
) {}
