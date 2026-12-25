import {
  ArgsType,
  Field,
  Float,
  ID,
  InputType,
  Int,
  PartialType,
  PickType,
} from '@nestjs/graphql'
import { Transform, Type } from 'class-transformer'
import {
  ArrayMaxSize,
  ArrayMinSize,
  ArrayUnique,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator'
import {
  COLOR_SIZES_MAX,
  DESCRIPTION_MAX_LENGTH,
  HEX_COLOR_PATTERN,
  NAME_MAX_LENGTH,
  PRICE_MAX,
  PRODUCT_COLORS_MAX,
  PRODUCT_PHOTOS_MAX,
  RELEASE_YEAR_MAX,
  RELEASE_YEAR_MIN,
  SIZE_MAX,
  SIZE_MIN,
  SLUG_MAX_LENGTH,
  SLUG_PATTERN,
  STOCK_CHANGE_MAX,
  STOCK_LIST_MAX,
} from '@swoosh/shared'
import { PaginationInput } from '@/common/pagination'
import { PhotoInput } from '@/modules/platform/photos'
import { trimText } from '@/shared/utils'
import { PRODUCT_GENDER } from './products.constants'
import type { ProductGender } from './products.types'

@InputType()
export class ColorInput {
  @Field(() => ID, { nullable: true })
  @IsOptional()
  @IsUUID()
  id?: string | null

  @Field()
  @Transform(({ value }) => trimText(value))
  @IsNotEmpty()
  @MaxLength(NAME_MAX_LENGTH)
  name!: string

  @Field()
  @Matches(HEX_COLOR_PATTERN)
  hex!: string

  @Field(() => [Float])
  @ArrayMinSize(1)
  @ArrayMaxSize(COLOR_SIZES_MAX)
  @ArrayUnique()
  @IsNumber({ maxDecimalPlaces: 1 }, { each: true })
  @Min(SIZE_MIN, { each: true })
  @Max(SIZE_MAX, { each: true })
  sizes!: number[]
}

@InputType()
export class ProductInput {
  @Field()
  @Transform(({ value }) => trimText(value))
  @IsNotEmpty()
  @MaxLength(NAME_MAX_LENGTH)
  name!: string

  @Field()
  @IsNotEmpty()
  @Matches(SLUG_PATTERN)
  @MaxLength(SLUG_MAX_LENGTH)
  slug!: string

  @Field()
  @Transform(({ value }) => trimText(value))
  @IsNotEmpty()
  @MaxLength(DESCRIPTION_MAX_LENGTH)
  description!: string

  @Field(() => Int)
  @IsInt()
  @Min(1)
  @Max(PRICE_MAX)
  price!: number

  @Field(() => Int, { nullable: true })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(PRICE_MAX)
  oldPrice?: number | null

  @Field(() => String, { nullable: true })
  @Transform(({ value }) => trimText(value))
  @IsOptional()
  @IsNotEmpty()
  @MaxLength(NAME_MAX_LENGTH)
  material?: string | null

  @Field(() => PRODUCT_GENDER)
  @IsNotEmpty()
  @IsEnum(PRODUCT_GENDER)
  gender!: ProductGender

  @Field(() => String, { nullable: true })
  @Transform(({ value }) => trimText(value))
  @IsOptional()
  @IsNotEmpty()
  @MaxLength(NAME_MAX_LENGTH)
  country?: string | null

  @Field(() => Int, { nullable: true })
  @IsOptional()
  @IsInt()
  @Min(RELEASE_YEAR_MIN)
  @Max(RELEASE_YEAR_MAX)
  releaseYear?: number | null

  @Field(() => ID)
  @IsUUID()
  categoryId!: string

  @Field(() => [ColorInput])
  @IsNotEmpty()
  @ArrayMinSize(1)
  @ArrayMaxSize(PRODUCT_COLORS_MAX)
  @ValidateNested({ each: true })
  @Type(() => ColorInput)
  colors!: ColorInput[]

  @Field()
  @IsBoolean()
  isHit!: boolean

  @Field()
  @IsBoolean()
  isNew!: boolean
}

@InputType({ isAbstract: true })
class ProductChangesInput extends ProductInput {
  @Field()
  @IsBoolean()
  isWithdrawn!: boolean

  @Field(() => [PhotoInput])
  @ArrayMaxSize(PRODUCT_PHOTOS_MAX)
  @ArrayUnique(({ fileId }: PhotoInput) => fileId)
  @ValidateNested({ each: true })
  @Type(() => PhotoInput)
  photos!: PhotoInput[]
}

@InputType()
export class UpdateProductInput extends PartialType(ProductChangesInput, {
  skipNullProperties: false,
}) {}

@InputType()
export class StockChangeInput {
  @Field(() => ID)
  @IsUUID()
  sizeId!: string

  @Field(() => Int)
  @IsInt()
  @Min(-STOCK_CHANGE_MAX)
  @Max(STOCK_CHANGE_MAX)
  change!: number
}

@InputType()
export class StockInput {
  @Field(() => [StockChangeInput])
  @ArrayMinSize(1)
  @ArrayMaxSize(STOCK_LIST_MAX)
  @ArrayUnique(({ sizeId }: StockChangeInput) => sizeId)
  @ValidateNested({ each: true })
  @Type(() => StockChangeInput)
  changes!: StockChangeInput[]
}

@InputType()
export class AdminProductsInput extends PaginationInput {}

@ArgsType()
export class ProductSlugArgs extends PickType(
  ProductInput,
  ['slug'] as const,
  ArgsType,
) {}
