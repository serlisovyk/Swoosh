import { Field, InputType } from '@nestjs/graphql'
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  Matches,
} from 'class-validator'
import {
  EMAIL_MAX_LENGTH,
  MESSAGE_MAX_LENGTH,
  NAME_MAX_LENGTH,
  PHONE_PATTERN,
  UNQUOTED_ASCII_PATTERN,
} from '@swoosh/shared'
import { PaginationInput } from '@/common/pagination'
import { TextField } from '@/common/validation'
import {
  INDIVIDUAL_ORDER_STATUS,
  type IndividualOrderStatus,
} from './individual-orders.enums'

@InputType()
export class IndividualOrderInput {
  @TextField(NAME_MAX_LENGTH, {
    description: 'The name of the sender, up to 100 characters',
  })
  name!: string

  @Field({ description: 'The phone number: 1 to 20 digits and nothing else' })
  @IsNotEmpty()
  @Matches(PHONE_PATTERN)
  phone!: string

  @TextField(EMAIL_MAX_LENGTH, {
    description: 'The email address to answer to, up to 254 characters',
  })
  @IsEmail()
  @Matches(UNQUOTED_ASCII_PATTERN)
  email!: string

  @TextField(MESSAGE_MAX_LENGTH, {
    isOptional: true,
    description: 'What the sender wants to say, up to 1000 characters',
  })
  message?: string | null
}

@InputType()
export class IndividualOrderStatusInput {
  @Field(() => INDIVIDUAL_ORDER_STATUS, { description: 'The status to set' })
  @IsEnum(INDIVIDUAL_ORDER_STATUS)
  status!: IndividualOrderStatus
}

@InputType()
export class IndividualOrdersInput extends PaginationInput {
  @Field(() => INDIVIDUAL_ORDER_STATUS, {
    nullable: true,
    description: 'Only requests with this status; all without it',
  })
  @IsOptional()
  @IsEnum(INDIVIDUAL_ORDER_STATUS)
  status?: IndividualOrderStatus | null
}
