import { Field, InputType } from '@nestjs/graphql'
import { IsEnum } from 'class-validator'
import { PaginationInput } from '@/common/pagination'
import { PRODUCT_SORT } from './catalog.constants'
import type { ProductSort } from './catalog.types'

@InputType()
export class ProductsInput extends PaginationInput {
  @Field(() => PRODUCT_SORT, { defaultValue: PRODUCT_SORT.NEWEST })
  @IsEnum(PRODUCT_SORT)
  sort!: ProductSort
}
