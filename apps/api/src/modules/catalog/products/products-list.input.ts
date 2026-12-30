import { Field, ID, InputType, OmitType } from '@nestjs/graphql'
import { Transform } from 'class-transformer'
import {
  IsBoolean,
  IsEnum,
  IsOptional,
  IsUUID,
  MaxLength,
} from 'class-validator'
import { NAME_MAX_LENGTH } from '@swoosh/shared'
import { PaginationInput } from '@/common/pagination'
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

  @Field(() => Boolean, {
    nullable: true,
    description:
      'true finds only drafts, never on sale yet, false leaves them out; null or left out finds both',
  })
  @IsOptional()
  @IsBoolean()
  isDraft?: boolean | null

  @Field(() => ADMIN_PRODUCT_SORT, {
    nullable: true,
    description:
      'The order; without it the newest first, or the most alike names first with a search',
  })
  @IsOptional()
  @IsEnum(ADMIN_PRODUCT_SORT)
  sort?: AdminProductSort | null
}

@InputType()
export class AdminProductsCsvInput extends OmitType(AdminProductsInput, [
  'page',
  'pageSize',
] as const) {}
