import { Field, ID, ObjectType } from '@nestjs/graphql'
import { PageModel } from '@/common/pagination'

@ObjectType()
export class NewsletterSubscription {
  @Field(() => ID, { description: 'The UUID of the subscription' })
  id!: string

  @Field({ description: 'The subscribed email address, in lower case' })
  email!: string

  @Field({ description: 'When the address was first left' })
  createdAt!: Date
}

@ObjectType()
export class NewsletterSubscriptionsPage extends PageModel {
  @Field(() => [NewsletterSubscription], {
    description: 'The subscriptions of this page, the newest first',
  })
  items!: NewsletterSubscription[]
}
