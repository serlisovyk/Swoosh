import { Field, InputType, Int } from '@nestjs/graphql'
import { IsEmail, IsInt, Matches, Max, Min } from 'class-validator'
import {
  EMAIL_MAX_LENGTH,
  NAME_MAX_LENGTH,
  OPENING_HOURS_MAX_LENGTH,
  PRICE_MAX,
  SHOP_ADDRESS_MAX_LENGTH,
  SHOP_PHONE_MAX_LENGTH,
  SHOP_PHONE_PATTERN,
  UNQUOTED_ASCII_PATTERN,
} from '@swoosh/shared'
import { ONE_LINE_PATTERN, TextField } from '@/common/validation'

@InputType()
export class ShopContactsInput {
  @TextField(SHOP_PHONE_MAX_LENGTH, {
    description:
      'The phone of the shop, up to 30 characters: digits, spaces, +, -, ( and )',
  })
  @Matches(SHOP_PHONE_PATTERN)
  phone!: string

  @TextField(EMAIL_MAX_LENGTH, {
    description: 'The email of the shop, up to 254 characters',
  })
  @IsEmail()
  @Matches(UNQUOTED_ASCII_PATTERN)
  email!: string
}

@InputType()
export class DeliveryPricesInput {
  @Field(() => Int, {
    description: 'The price of the courier in whole cents, from 0',
  })
  @IsInt()
  @Min(0)
  @Max(PRICE_MAX)
  courierPrice!: number

  @Field(() => Int, {
    description:
      'The total of the items, after the sale and the promo code, from which the courier is free, in whole cents; 0 makes it always free',
  })
  @IsInt()
  @Min(0)
  @Max(PRICE_MAX)
  freeCourierFrom!: number
}

@InputType()
export class PickupShopInput {
  @TextField(NAME_MAX_LENGTH, {
    description: 'The name of the shop, unique, up to 100 characters',
  })
  name!: string

  @TextField(SHOP_ADDRESS_MAX_LENGTH, {
    description: 'The street address of the shop, up to 200 characters',
  })
  address!: string

  @TextField(OPENING_HOURS_MAX_LENGTH, {
    description:
      'When the shop is open, as one line of text up to 100 characters',
  })
  @Matches(ONE_LINE_PATTERN)
  openingHours!: string
}
