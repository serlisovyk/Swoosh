import { InputType, PickType } from '@nestjs/graphql'
import { NewUserInput } from '@/modules/users'

@InputType()
export class NewsletterSubscriptionInput extends PickType(NewUserInput, [
  'email',
] as const) {}
