import {
  Field,
  Float,
  ID,
  InputType,
  Int,
  OmitType,
  PickType,
} from '@nestjs/graphql'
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
  CANCELLATION_REASON_MAX_LENGTH,
  EMAIL_MAX_LENGTH,
  MESSAGE_MAX_LENGTH,
  NAME_PART_MAX_LENGTH,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  PHONE_PATTERN,
  SLUG_MAX_LENGTH,
  STAFF_NOTE_MAX_LENGTH,
} from '@swoosh/shared'
import { PaginationInput } from '@/common/pagination'
import { TextField } from '@/common/validation'
import {
  AddressField,
  NAME_WITHOUT_LINK_PATTERN,
  NewUserInput,
} from '@/modules/identity/users'
import { DELIVERY_METHOD, type DeliveryMethod } from '@/modules/sales/delivery'
import { trimText } from '@/shared/utils'
import {
  ORDER_SORT,
  ORDER_STATUS,
  PAYMENT_METHOD,
  PAYMENT_STATUS,
  type OrderSort,
  type OrderStatus,
  type PaymentMethod,
  type PaymentStatus,
} from './orders.enums'
import { ORDER_NUMBER_MAX, ORDER_TOKEN_MAX_LENGTH } from './orders.constants'

@InputType()
export class OrderAddressInput {
  @AddressField({
    isOptional: true,
    description: 'The company of the recipient; may be left out',
  })
  company?: string | null

  @AddressField({ description: 'The region or the state' })
  region!: string

  @AddressField({ description: 'The city or the town' })
  city!: string

  @AddressField({ description: 'The street' })
  street!: string

  @AddressField({ description: 'The postal code' })
  postalCode!: string

  @AddressField({ description: 'The house, with the flat if there is one' })
  house!: string
}

@InputType()
export class OrderInput extends PickType(NewUserInput, ['email'] as const) {
  @Field(() => ID, {
    description:
      'The UUID the client makes for one order; the same one gives the same order again',
  })
  @IsUUID()
  requestId!: string

  @Field(() => Float, {
    description:
      'The total the buyer saw, delivery included, in whole cents; a different one is refused',
  })
  @IsInt()
  @Min(0)
  @Max(Number.MAX_SAFE_INTEGER)
  expectedTotal!: number

  @TextField(NAME_PART_MAX_LENGTH, {
    description: 'The first name of the recipient, without links',
  })
  @Matches(NAME_WITHOUT_LINK_PATTERN)
  firstName!: string

  @TextField(NAME_PART_MAX_LENGTH, {
    description: 'The last name of the recipient, without links',
  })
  @Matches(NAME_WITHOUT_LINK_PATTERN)
  lastName!: string

  @Field({
    description: 'The phone of the recipient, digits only',
  })
  @IsNotEmpty()
  @Matches(PHONE_PATTERN)
  phone!: string

  @Field(() => DELIVERY_METHOD, {
    description: 'How the order reaches the buyer',
  })
  @IsEnum(DELIVERY_METHOD)
  deliveryMethod!: DeliveryMethod

  @Field(() => ID, {
    nullable: true,
    description:
      'The id of the shop for a pickup; must be left out for a courier',
  })
  @IsOptional()
  @IsString()
  @MaxLength(SLUG_MAX_LENGTH)
  shopId?: string | null

  @Field(() => OrderAddressInput, {
    nullable: true,
    description: 'The address for a courier; must be left out for a pickup',
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => OrderAddressInput)
  address?: OrderAddressInput | null

  @Field(() => PAYMENT_METHOD, { description: 'How the buyer will pay' })
  @IsEnum(PAYMENT_METHOD)
  paymentMethod!: PaymentMethod

  @TextField(MESSAGE_MAX_LENGTH, {
    isOptional: true,
    description: 'A message to the shop; may be left out',
  })
  comment?: string | null

  @Field(() => String, {
    nullable: true,
    description:
      'The password of an account to open for a guest; must be left out when signed in',
  })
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
  @Field({
    description: 'The secret token from the link in a letter about the order',
  })
  @IsNotEmpty()
  @MaxLength(ORDER_TOKEN_MAX_LENGTH)
  token!: string
}

@InputType({ isAbstract: true })
export class CancellationReasonInput {
  @TextField(CANCELLATION_REASON_MAX_LENGTH, {
    isOptional: true,
    description:
      'Why the order is canceled, plain text that the buyer reads; may be left out, and is refused where nothing is canceled',
  })
  reason?: string | null
}

@InputType()
export class OrderStatusInput extends CancellationReasonInput {
  @Field(() => ORDER_STATUS, { description: 'The new status' })
  @IsEnum(ORDER_STATUS)
  status!: OrderStatus
}

@InputType()
export class OrderNoteInput {
  @TextField(STAFF_NOTE_MAX_LENGTH, {
    isOptional: true,
    description:
      'The note of the staff, plain text; null removes it, left out keeps it',
  })
  note?: string | null

  @Field(() => Int, {
    description:
      'The version of the note that was read; a note changed since is not replaced',
  })
  @IsInt()
  @Min(1)
  version!: number
}

@InputType()
export class AdminOrdersInput extends PaginationInput {
  @Field(() => ORDER_STATUS, {
    nullable: true,
    description: 'Only orders of this status; null for all',
  })
  @IsOptional()
  @IsEnum(ORDER_STATUS)
  status?: OrderStatus | null

  @Field(() => PAYMENT_STATUS, {
    nullable: true,
    description:
      'Only orders whose online payment is in this state; null for all',
  })
  @IsOptional()
  @IsEnum(PAYMENT_STATUS)
  paymentStatus?: PaymentStatus | null

  @Field(() => PAYMENT_METHOD, {
    nullable: true,
    description: 'Only orders paid in this way; null for all',
  })
  @IsOptional()
  @IsEnum(PAYMENT_METHOD)
  paymentMethod?: PaymentMethod | null

  @Field(() => DELIVERY_METHOD, {
    nullable: true,
    description: 'Only orders delivered in this way; null for all',
  })
  @IsOptional()
  @IsEnum(DELIVERY_METHOD)
  deliveryMethod?: DeliveryMethod | null

  @Field(() => ORDER_SORT, {
    nullable: true,
    description: 'The order of the list; null for the newest first',
  })
  @IsOptional()
  @IsEnum(ORDER_SORT)
  sort?: OrderSort | null

  @Field(() => String, {
    nullable: true,
    description:
      'A part of the email, the phone or the full name, or the whole number; null for all',
  })
  @Transform(({ value }) => trimText(value))
  @IsOptional()
  @MaxLength(EMAIL_MAX_LENGTH)
  search?: string | null
}

@InputType()
export class GuestOrdersInput extends OmitType(AdminOrdersInput, [
  'search',
] as const) {
  @Field(() => Int, {
    nullable: true,
    description: 'The whole number of one order; null for all',
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(ORDER_NUMBER_MAX)
  number?: number | null
}
