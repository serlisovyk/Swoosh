import { Field, InputType, Int, PickType } from '@nestjs/graphql'
import { Transform } from 'class-transformer'
import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  Max,
  MaxDate,
  MaxLength,
  Min,
  MinDate,
} from 'class-validator'
import {
  PRICE_MAX,
  PROMO_CODE_MAX_LENGTH,
  PROMO_CODE_USES_MAX,
} from '@swoosh/shared'
import { PaginationInput } from '@/common/pagination'
import { DATE_MAX, DATE_MIN } from '@/shared/constants'
import { normalizePromoCode } from './promo-codes.utils'
import { PROMO_CODE_PERCENT_MAX } from './promo-codes.constants'

@InputType()
export class PromoCodeInput {
  @Field({
    description:
      'The promo code; spaces around it and the case of its letters do not matter',
  })
  @Transform(({ value }) => normalizePromoCode(value))
  @IsNotEmpty()
  @MaxLength(PROMO_CODE_MAX_LENGTH)
  code!: string

  @Field(() => Int, {
    nullable: true,
    defaultValue: null,
    description: 'The percent to take off; give either this or amount',
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(PROMO_CODE_PERCENT_MAX)
  percent!: number | null

  @Field(() => Int, {
    nullable: true,
    defaultValue: null,
    description: 'The whole cents to take off; give either this or percent',
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(PRICE_MAX)
  amount!: number | null

  @Field(() => Date, {
    nullable: true,
    defaultValue: null,
    description:
      'From this moment the code takes nothing; null when it does not expire',
  })
  @IsOptional()
  @MinDate(DATE_MIN)
  @MaxDate(DATE_MAX)
  expiresAt!: Date | null

  @Field(() => Int, {
    nullable: true,
    defaultValue: null,
    description:
      'The least sum of the items at full price, in whole cents; null when any sum fits',
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(PRICE_MAX)
  minimumSum!: number | null

  @Field(() => Int, {
    nullable: true,
    defaultValue: null,
    description:
      'How many orders may spend the code; null when there is no limit',
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(PROMO_CODE_USES_MAX)
  maxUses!: number | null

  @Field({ description: 'False switches the code off' })
  @IsBoolean()
  isActive!: boolean
}

@InputType()
export class ApplyPromoCodeInput extends PickType(PromoCodeInput, [
  'code',
] as const) {}

@InputType()
export class PromoCodesInput extends PaginationInput {}
