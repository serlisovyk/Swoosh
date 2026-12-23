import { Field, InputType } from '@nestjs/graphql'
import { Transform } from 'class-transformer'
import { IsEmail, IsNotEmpty, Matches, MaxLength } from 'class-validator'
import {
  EMAIL_MAX_LENGTH,
  MESSAGE_MAX_LENGTH,
  NAME_MAX_LENGTH,
  UNQUOTED_ASCII_PATTERN,
} from '@swoosh/shared'
import { PaginationInput } from '@/common/pagination'
import { trimText } from '@/shared/utils'

@InputType()
export class ContactRequestInput {
  @Field()
  @Transform(({ value }) => trimText(value))
  @IsNotEmpty()
  @MaxLength(NAME_MAX_LENGTH)
  name!: string

  @Field()
  @Transform(({ value }) => trimText(value))
  @IsNotEmpty()
  @IsEmail()
  @Matches(UNQUOTED_ASCII_PATTERN)
  @MaxLength(EMAIL_MAX_LENGTH)
  email!: string

  @Field()
  @Transform(({ value }) => trimText(value))
  @IsNotEmpty()
  @MaxLength(MESSAGE_MAX_LENGTH)
  message!: string
}

@InputType()
export class ContactRequestsInput extends PaginationInput {}
