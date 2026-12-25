import { Field, Float, ID, InputType, Int } from '@nestjs/graphql'
import { Transform } from 'class-transformer'
import {
  ArrayMaxSize,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator'
import { FAVORITES_MAX, NAME_MAX_LENGTH, PRICE_MAX } from '@swoosh/shared'
import { PaginationInput } from '@/common/pagination'
import { trimText } from '@/shared/utils'
import { PRODUCT_GENDER } from '../products.constants'
import type { ProductGender } from '../products.types'
import { FILTER_VALUES_MAX, PRODUCT_SORT } from './catalog.constants'
import type { ProductSort } from './catalog.types'

@InputType()
export class ProductsByIdsInput extends PaginationInput {
  @Field(() => [ID])
  @ArrayMaxSize(FAVORITES_MAX)
  @IsUUID(undefined, { each: true })
  productIds!: string[]
}

@InputType()
export class ProductsInput extends PaginationInput {
  @Field(() => [ID], { nullable: true })
  @IsOptional()
  @ArrayMaxSize(FILTER_VALUES_MAX)
  @IsUUID(undefined, { each: true })
  categoryIds?: string[] | null

  @Field(() => [PRODUCT_GENDER], { nullable: true })
  @IsOptional()
  @ArrayMaxSize(FILTER_VALUES_MAX)
  @IsEnum(PRODUCT_GENDER, { each: true })
  genders?: ProductGender[] | null

  @Field(() => [Float], { nullable: true })
  @IsOptional()
  @ArrayMaxSize(FILTER_VALUES_MAX)
  @IsNumber({}, { each: true })
  sizes?: number[] | null

  @Field(() => [String], { nullable: true })
  @IsOptional()
  @ArrayMaxSize(FILTER_VALUES_MAX)
  @MaxLength(NAME_MAX_LENGTH, { each: true })
  colors?: string[] | null

  @Field(() => [String], { nullable: true })
  @IsOptional()
  @ArrayMaxSize(FILTER_VALUES_MAX)
  @MaxLength(NAME_MAX_LENGTH, { each: true })
  materials?: string[] | null

  @Field(() => Int, { nullable: true })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(PRICE_MAX)
  minPrice?: number | null

  @Field(() => Int, { nullable: true })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(PRICE_MAX)
  maxPrice?: number | null

  @Field(() => Boolean, { nullable: true })
  @IsOptional()
  @IsBoolean()
  isHit?: boolean | null

  @Field(() => Boolean, { nullable: true })
  @IsOptional()
  @IsBoolean()
  isNew?: boolean | null

  @Field(() => Boolean, { nullable: true })
  @IsOptional()
  @IsBoolean()
  hasDiscount?: boolean | null

  @Field(() => String, { nullable: true })
  @Transform(({ value }) => trimText(value))
  @IsOptional()
  @MaxLength(NAME_MAX_LENGTH)
  search?: string | null

  @Field(() => PRODUCT_SORT, { nullable: true })
  @IsOptional()
  @IsEnum(PRODUCT_SORT)
  sort?: ProductSort | null
}
