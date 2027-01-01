import { Field, InputType, PickType } from '@nestjs/graphql'
import { Transform } from 'class-transformer'
import { IsOptional, MaxLength } from 'class-validator'
import { EMAIL_MAX_LENGTH } from '@swoosh/shared'
import { PaginationInput } from '@/common/pagination'
import { NewUserInput } from '@/modules/identity/users'
import { trimText } from '@/shared/utils'

@InputType()
export class NewsletterSubscriptionInput extends PickType(NewUserInput, [
  'email',
] as const) {}

@InputType()
export class NewsletterSubscriptionsInput extends PaginationInput {
  @Field(() => String, {
    nullable: true,
    description: 'A part of the address; null for all',
  })
  @Transform(({ value }) => trimText(value))
  @IsOptional()
  @MaxLength(EMAIL_MAX_LENGTH)
  search?: string | null
}
