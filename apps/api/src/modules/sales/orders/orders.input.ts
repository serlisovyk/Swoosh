import { Field, Float, ID, InputType, PickType } from '@nestjs/graphql'
import { Transform, Type } from 'class-transformer'
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator'
import {
  EMAIL_MAX_LENGTH,
  MESSAGE_MAX_LENGTH,
  NAME_PART_MAX_LENGTH,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  PHONE_PATTERN,
  SLUG_MAX_LENGTH,
} from '@swoosh/shared'
import { PaginationInput } from '@/common/pagination'
import {
  AddressField,
  NAME_WITHOUT_LINK_PATTERN,
  NewUserInput,
} from '@/modules/identity/users'
import { DELIVERY_METHOD, type DeliveryMethod } from '@/modules/sales/delivery'
import { trimText } from '@/shared/utils'
import { AddressLineField } from './address-line-field.decorator'
import {
  ORDER_STATUS,
  ORDER_TOKEN_MAX_LENGTH,
  PAYMENT_METHOD,
} from './orders.constants'
import type { OrderStatus, PaymentMethod } from './orders.types'

@InputType()
export class OrderAddressInput {
  @AddressField()
  company?: string | null

  @AddressLineField()
  region!: string

  @AddressLineField()
  city!: string

  @AddressLineField()
  street!: string

  @AddressLineField()
  postalCode!: string

  @AddressLineField()
  house!: string
}

@InputType()
export class OrderInput extends PickType(NewUserInput, ['email'] as const) {
  @Field(() => ID)
  @IsUUID()
  requestId!: string

  @Field(() => Float)
  @IsInt()
  @Min(0)
  @Max(Number.MAX_SAFE_INTEGER)
  expectedTotal!: number

  @Field()
  @Transform(({ value }) => trimText(value))
  @IsNotEmpty()
  @MaxLength(NAME_PART_MAX_LENGTH)
  @Matches(NAME_WITHOUT_LINK_PATTERN)
  firstName!: string

  @Field()
  @Transform(({ value }) => trimText(value))
  @IsNotEmpty()
  @MaxLength(NAME_PART_MAX_LENGTH)
  @Matches(NAME_WITHOUT_LINK_PATTERN)
  lastName!: string

  @Field()
  @IsNotEmpty()
  @Matches(PHONE_PATTERN)
  phone!: string

  @Field(() => DELIVERY_METHOD)
  @IsEnum(DELIVERY_METHOD)
  deliveryMethod!: DeliveryMethod

  @Field(() => ID, { nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(SLUG_MAX_LENGTH)
  shopId?: string | null

  @Field(() => OrderAddressInput, { nullable: true })
  @IsOptional()
  @ValidateNested()
  @Type(() => OrderAddressInput)
  address?: OrderAddressInput | null

  @Field(() => PAYMENT_METHOD)
  @IsEnum(PAYMENT_METHOD)
  paymentMethod!: PaymentMethod

  @Field(() => String, { nullable: true })
  @Transform(({ value }) => trimText(value))
  @IsOptional()
  @IsNotEmpty()
  @MaxLength(MESSAGE_MAX_LENGTH)
  comment?: string | null

  @Field(() => String, { nullable: true })
  @IsOptional()
  @MinLength(PASSWORD_MIN_LENGTH)
  @MaxLength(PASSWORD_MAX_LENGTH)
  password?: string | null
}

@InputType()
export class OrderRequestInput extends PickType(OrderInput, [
  'requestId',
] as const) {}

@InputType()
export class MyOrdersInput extends PaginationInput {}

@InputType()
export class OrderTokenInput {
  @Field()
  @IsNotEmpty()
  @MaxLength(ORDER_TOKEN_MAX_LENGTH)
  token!: string
}

@InputType()
export class OrderStatusInput {
  @Field(() => ORDER_STATUS)
  @IsEnum(ORDER_STATUS)
  status!: OrderStatus
}

@InputType()
export class AdminOrdersInput extends PaginationInput {
  @Field(() => ORDER_STATUS, { nullable: true })
  @IsOptional()
  @IsEnum(ORDER_STATUS)
  status?: OrderStatus | null

  @Field(() => String, { nullable: true })
  @Transform(({ value }) => trimText(value))
  @IsOptional()
  @MaxLength(EMAIL_MAX_LENGTH)
  search?: string | null
}
