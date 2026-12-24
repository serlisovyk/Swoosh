import { InputType, PickType } from '@nestjs/graphql'
import { PaginationInput } from '@/common/pagination'
import { NewUserInput } from '@/modules/identity/users'

@InputType()
export class NewsletterSubscriptionInput extends PickType(NewUserInput, [
  'email',
] as const) {}

@InputType()
export class NewsletterSubscriptionsInput extends PaginationInput {}
