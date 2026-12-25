import { InputType } from '@nestjs/graphql'
import { IsEmail, Matches } from 'class-validator'
import {
  EMAIL_MAX_LENGTH,
  MESSAGE_MAX_LENGTH,
  NAME_MAX_LENGTH,
  UNQUOTED_ASCII_PATTERN,
} from '@swoosh/shared'
import { PaginationInput } from '@/common/pagination'
import { TextField } from '@/common/validation'

@InputType()
export class ContactRequestInput {
  @TextField(NAME_MAX_LENGTH)
  name!: string

  @TextField(EMAIL_MAX_LENGTH)
  @IsEmail()
  @Matches(UNQUOTED_ASCII_PATTERN)
  email!: string

  @TextField(MESSAGE_MAX_LENGTH)
  message!: string
}

@InputType()
export class ContactRequestsInput extends PaginationInput {}
