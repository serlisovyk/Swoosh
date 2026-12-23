import { ArgsType, Field } from '@nestjs/graphql'
import { IsNotEmpty, Matches, MaxLength } from 'class-validator'
import { SLUG_MAX_LENGTH, SLUG_PATTERN } from '@swoosh/shared'

@ArgsType()
export class CategorySlugArgs {
  @Field()
  @IsNotEmpty()
  @Matches(SLUG_PATTERN)
  @MaxLength(SLUG_MAX_LENGTH)
  slug!: string
}
