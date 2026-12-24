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
  @Field()
  @Transform(({ value }) => normalizePromoCode(value))
  @IsNotEmpty()
  @MaxLength(PROMO_CODE_MAX_LENGTH)
  code!: string

  @Field(() => Int, { nullable: true, defaultValue: null })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(PROMO_CODE_PERCENT_MAX)
  percent!: number | null

  @Field(() => Int, { nullable: true, defaultValue: null })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(PRICE_MAX)
  amount!: number | null

  @Field(() => Date, { nullable: true, defaultValue: null })
  @IsOptional()
  @MinDate(DATE_MIN)
  @MaxDate(DATE_MAX)
  expiresAt!: Date | null

  @Field(() => Int, { nullable: true, defaultValue: null })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(PRICE_MAX)
  minimumSum!: number | null

  @Field(() => Int, { nullable: true, defaultValue: null })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(PROMO_CODE_USES_MAX)
  maxUses!: number | null

  @Field()
  @IsBoolean()
  isActive!: boolean
}

@InputType()
export class ApplyPromoCodeInput extends PickType(PromoCodeInput, [
  'code',
] as const) {}

@InputType()
export class PromoCodesInput extends PaginationInput {}
