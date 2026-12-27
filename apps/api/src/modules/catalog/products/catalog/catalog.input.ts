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
import {
  FAVORITES_MAX,
  NAME_MAX_LENGTH,
  PRICE_MAX,
  SIZE_MAX,
  SIZE_MIN,
} from '@swoosh/shared'
import { PaginationInput } from '@/common/pagination'
import { trimText } from '@/shared/utils'
import { PRODUCT_GENDER, type ProductGender } from '../products.enums'
import { PRODUCT_SORT, type ProductSort } from './catalog.enums'
import { FILTER_VALUES_MAX } from './catalog.constants'

@InputType()
export class ProductsByIdsInput extends PaginationInput {
  @Field(() => [ID], {
    description: 'The UUIDs of the products, in the order to give the cards',
  })
  @ArrayMaxSize(FAVORITES_MAX)
  @IsUUID(undefined, { each: true })
  productIds!: string[]
}

@InputType()
export class ProductsInput extends PaginationInput {
  @Field(() => [ID], {
    nullable: true,
    description: 'Products of any of these categories',
  })
  @IsOptional()
  @ArrayMaxSize(FILTER_VALUES_MAX)
  @IsUUID(undefined, { each: true })
  categoryIds?: string[] | null

  @Field(() => [PRODUCT_GENDER], {
    nullable: true,
    description: 'Products for any of these; MEN and WOMEN find UNISEX too',
  })
  @IsOptional()
  @ArrayMaxSize(FILTER_VALUES_MAX)
  @IsEnum(PRODUCT_GENDER, { each: true })
  genders?: ProductGender[] | null

  @Field(() => [Float], {
    nullable: true,
    description:
      'Any of these sizes with pairs in stock; together with colors, in one color',
  })
  @IsOptional()
  @ArrayMaxSize(FILTER_VALUES_MAX)
  @IsNumber({}, { each: true })
  @Min(SIZE_MIN, { each: true })
  @Max(SIZE_MAX, { each: true })
  sizes?: number[] | null

  @Field(() => [String], {
    nullable: true,
    description: 'Any of these color names, in any case of letters',
  })
  @IsOptional()
  @ArrayMaxSize(FILTER_VALUES_MAX)
  @MaxLength(NAME_MAX_LENGTH, { each: true })
  colors?: string[] | null

  @Field(() => [String], {
    nullable: true,
    description: 'Any of these materials, in any case of letters',
  })
  @IsOptional()
  @ArrayMaxSize(FILTER_VALUES_MAX)
  @MaxLength(NAME_MAX_LENGTH, { each: true })
  materials?: string[] | null

  @Field(() => Int, {
    nullable: true,
    description: 'The lowest price, in whole cents, included',
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(PRICE_MAX)
  minPrice?: number | null

  @Field(() => Int, {
    nullable: true,
    description: 'The highest price, in whole cents, included',
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(PRICE_MAX)
  maxPrice?: number | null

  @Field(() => Boolean, {
    nullable: true,
    description:
      'true finds only hits, false only the rest; null or left out finds both',
  })
  @IsOptional()
  @IsBoolean()
  isHit?: boolean | null

  @Field(() => Boolean, {
    nullable: true,
    description:
      'true finds only new ones, false only the rest; null or left out finds both',
  })
  @IsOptional()
  @IsBoolean()
  isNew?: boolean | null

  @Field(() => Boolean, {
    nullable: true,
    description:
      'true finds only products with oldPrice, false only without; null or left out finds both',
  })
  @IsOptional()
  @IsBoolean()
  hasDiscount?: boolean | null

  @Field(() => String, {
    nullable: true,
    description: 'A text looked for in the names; a typo may be forgiven',
  })
  @Transform(({ value }) => trimText(value))
  @IsOptional()
  @MaxLength(NAME_MAX_LENGTH)
  search?: string | null

  @Field(() => PRODUCT_SORT, {
    nullable: true,
    description:
      'The order; without it the newest first, or the most alike names first with a search',
  })
  @IsOptional()
  @IsEnum(PRODUCT_SORT)
  sort?: ProductSort | null
}
