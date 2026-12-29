import { InputType } from '@nestjs/graphql'
import { IsEmail, Matches } from 'class-validator'
import {
  EMAIL_MAX_LENGTH,
  MESSAGE_MAX_LENGTH,
  NAME_MAX_LENGTH,
  UNQUOTED_ASCII_PATTERN,
} from '@swoosh/shared'
import { TextField } from '@/common/validation'
import { RequestsInput } from '@/modules/forms/requests'

@InputType()
export class ContactRequestInput {
  @TextField(NAME_MAX_LENGTH, {
    description: 'The name of the sender, up to 100 characters',
  })
  name!: string

  @TextField(EMAIL_MAX_LENGTH, {
    description: 'The email address to answer to, up to 254 characters',
  })
  @IsEmail()
  @Matches(UNQUOTED_ASCII_PATTERN)
  email!: string

  @TextField(MESSAGE_MAX_LENGTH, {
    description: 'The message, up to 1000 characters',
  })
  message!: string
}

@InputType()
export class ContactRequestsInput extends RequestsInput {}
