import { Field, InputType } from '@nestjs/graphql'
import { Transform } from 'class-transformer'
import {
  IsEmail,
  IsEnum,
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
import { PaginationInput } from '@/common/pagination'
import { trimText } from '@/shared/utils'
import { INDIVIDUAL_ORDER_STATUS } from './individual-orders.constants'
import type { IndividualOrderStatus } from './individual-orders.types'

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
