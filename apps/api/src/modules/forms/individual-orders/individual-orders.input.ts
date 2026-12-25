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
import { INDIVIDUAL_ORDER_STATUS } from './individual-orders.constants'
import type { IndividualOrderStatus } from './individual-orders.types'

@InputType()
export class IndividualOrderInput {
  @TextField(NAME_MAX_LENGTH)
  name!: string

  @Field()
  @IsNotEmpty()
  @Matches(PHONE_PATTERN)
  phone!: string

  @TextField(EMAIL_MAX_LENGTH)
  @IsEmail()
  @Matches(UNQUOTED_ASCII_PATTERN)
  email!: string

  @TextField(MESSAGE_MAX_LENGTH, { isOptional: true })
  message?: string | null
}

@InputType()
export class IndividualOrderStatusInput {
  @Field(() => INDIVIDUAL_ORDER_STATUS)
  @IsEnum(INDIVIDUAL_ORDER_STATUS)
  status!: IndividualOrderStatus
}

@InputType()
export class IndividualOrdersInput extends PaginationInput {
  @Field(() => INDIVIDUAL_ORDER_STATUS, { nullable: true })
  @IsOptional()
  @IsEnum(INDIVIDUAL_ORDER_STATUS)
  status?: IndividualOrderStatus | null
}
