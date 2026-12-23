import { Field, InputType } from '@nestjs/graphql'
import { Transform } from 'class-transformer'
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  Matches,
  MaxLength,
} from 'class-validator'
import {
  EMAIL_MAX_LENGTH,
  MESSAGE_MAX_LENGTH,
  NAME_MAX_LENGTH,
  PHONE_PATTERN,
  UNQUOTED_ASCII_PATTERN,
} from '@swoosh/shared'
import { trimText } from '@/shared/utils'

@InputType()
export class IndividualOrderInput {
  @Field()
  @Transform(({ value }) => trimText(value))
  @IsNotEmpty()
  @MaxLength(NAME_MAX_LENGTH)
  name!: string

  @Field()
  @IsNotEmpty()
  @Matches(PHONE_PATTERN)
  phone!: string

  @Field()
  @Transform(({ value }) => trimText(value))
  @IsNotEmpty()
  @IsEmail()
  @Matches(UNQUOTED_ASCII_PATTERN)
  @MaxLength(EMAIL_MAX_LENGTH)
  email!: string

  @Field(() => String, { nullable: true })
  @Transform(({ value }) => trimText(value))
  @IsOptional()
  @IsNotEmpty()
  @MaxLength(MESSAGE_MAX_LENGTH)
  message?: string | null
}
