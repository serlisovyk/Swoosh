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
import { TextField } from '@/common/validation'
import { PhotoInput } from '@/modules/platform/photos'
import { trimText } from '@/shared/utils'
import {
  ADMIN_PRODUCT_SORT,
  PRODUCT_GENDER,
  STOCK_LEVEL,
  type AdminProductSort,
  type ProductGender,
  type StockLevel,
} from './products.enums'

@InputType()
export class ColorInput {
  @Field(() => ID, {
    nullable: true,
    description:
      'The UUID of a color of this product, to keep it; null or left out adds a new color',
  })
  @IsOptional()
  @IsUUID()
  id?: string | null

  @TextField(NAME_MAX_LENGTH, {
    description:
      'The name of the color, unique within the product in any case of letters',
  })
  name!: string

  @Field({ description: 'The color as #rrggbb' })
  @Matches(HEX_COLOR_PATTERN)
  hex!: string

  @Field(() => [Float], {
    description:
      'Every size of the color; a new one has no stock, and one with stock cannot be left out',
  })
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
  @TextField(NAME_MAX_LENGTH, { description: 'The name of the model' })
  name!: string

  @Field({
    description:
      'The part of the address that names the product, unique: small Latin letters, digits and single hyphens',
  })
  @IsNotEmpty()
  @Matches(SLUG_PATTERN)
  @MaxLength(SLUG_MAX_LENGTH)
  slug!: string

  @TextField(DESCRIPTION_MAX_LENGTH, {
    description: 'The text about the product',
  })
  description!: string

  @Field(() => Int, {
    description: 'The price to pay for a pair, in whole cents',
  })
  @IsInt()
  @Min(1)
  @Max(PRICE_MAX)
  price!: number

  @Field(() => Int, {
    nullable: true,
    description:
      'The price before the discount, in whole cents, above price; null without a discount',
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(PRICE_MAX)
  oldPrice?: number | null

  @TextField(NAME_MAX_LENGTH, {
    isOptional: true,
    description: 'The material of the pair; null when not stated',
  })
  material?: string | null

  @Field(() => PRODUCT_GENDER, { description: 'Whom the pair is made for' })
  @IsNotEmpty()
  @IsEnum(PRODUCT_GENDER)
  gender!: ProductGender

  @TextField(NAME_MAX_LENGTH, {
    isOptional: true,
    description: 'The country where the pair is made; null when not stated',
  })
  country?: string | null

  @Field(() => Int, {
    nullable: true,
    description: 'The year the model was released; null when not stated',
  })
  @IsOptional()
  @IsInt()
  @Min(RELEASE_YEAR_MIN)
  @Max(RELEASE_YEAR_MAX)
  releaseYear?: number | null

  @Field(() => ID, { description: 'The UUID of the category' })
  @IsUUID()
  categoryId!: string

  @Field(() => [ColorInput], {
    description:
      'Every color of the product; one left out is removed, and one with stock cannot be left out',
  })
  @IsNotEmpty()
  @ArrayMinSize(1)
  @ArrayMaxSize(PRODUCT_COLORS_MAX)
  @ValidateNested({ each: true })
  @Type(() => ColorInput)
  colors!: ColorInput[]

  @Field({ description: 'Whether the shop marks the product as a hit' })
  @IsBoolean()
  isHit!: boolean

  @Field({ description: 'Whether the shop marks the product as new' })
  @IsBoolean()
  isNew!: boolean
}

@InputType({ isAbstract: true })
class ProductChangesInput extends ProductInput {
  @Field({
    description:
      'false puts the product on sale, a draft for the first time; true takes it off, and a draft stays a draft',
  })
  @IsBoolean()
  isWithdrawn!: boolean

  @Field(() => [PhotoInput], {
    description: 'Every photo in the order to show; one left out is removed',
  })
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
  @Field(() => ID, { description: 'The UUID of a ProductSize' })
  @IsUUID()
  sizeId!: string

  @Field(() => Int, {
    description: 'How many pairs to add; a negative number takes off',
  })
  @IsInt()
  @Min(-STOCK_CHANGE_MAX)
  @Max(STOCK_CHANGE_MAX)
  change!: number
}

@InputType()
export class StockInput {
  @Field(() => [StockChangeInput], {
    description: 'The changes, each size once; all of them are stored or none',
  })
  @ArrayMinSize(1)
  @ArrayMaxSize(STOCK_LIST_MAX)
  @ArrayUnique(({ sizeId }: StockChangeInput) => sizeId)
  @ValidateNested({ each: true })
  @Type(() => StockChangeInput)
  changes!: StockChangeInput[]
}

@InputType()
export class AdminProductsInput extends PaginationInput {
  @Field(() => String, {
    nullable: true,
    description: 'A text looked for in the names; a typo may be forgiven',
  })
  @Transform(({ value }) => trimText(value))
  @IsOptional()
  @MaxLength(NAME_MAX_LENGTH)
  search?: string | null

  @Field(() => ID, {
    nullable: true,
    description: 'Only products of the category with this UUID; null for all',
  })
  @IsOptional()
  @IsUUID()
  categoryId?: string | null

  @Field(() => PRODUCT_GENDER, {
    nullable: true,
    description:
      'Only products of exactly this value: MEN and WOMEN do not find UNISEX; null for all',
  })
  @IsOptional()
  @IsEnum(PRODUCT_GENDER)
  gender?: ProductGender | null

  @Field(() => STOCK_LEVEL, {
    nullable: true,
    description: 'Only products with this stock; null for all',
  })
  @IsOptional()
  @IsEnum(STOCK_LEVEL)
  stock?: StockLevel | null

  @Field(() => Boolean, {
    nullable: true,
    description:
      'true finds only products that are not on sale, drafts included, false only those on sale; null or left out finds both',
  })
  @IsOptional()
  @IsBoolean()
  isWithdrawn?: boolean | null

  @Field(() => ADMIN_PRODUCT_SORT, {
    nullable: true,
    description:
      'The order; without it the newest first, or the most alike names first with a search',
  })
  @IsOptional()
  @IsEnum(ADMIN_PRODUCT_SORT)
  sort?: AdminProductSort | null
}

@ArgsType()
export class ProductSlugArgs extends PickType(
  ProductInput,
  ['slug'] as const,
  ArgsType,
) {}
