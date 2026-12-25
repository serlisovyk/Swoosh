import { Field, Float, Int, ObjectType, PickType } from '@nestjs/graphql'
import { PageModel } from '@/common/pagination'
import { Category } from '@/modules/catalog/categories'
import {
  Product,
  ProductColor,
  ProductPhoto,
  ProductRating,
} from '../products.models'
import { PRODUCT_GENDER, type ProductGender } from '../products.enums'

@ObjectType()
export class CatalogColor extends PickType(ProductColor, [
  'name',
  'hex',
] as const) {}

@ObjectType()
export class CatalogPhoto extends PickType(ProductPhoto, [
  'alt',
  'sizes',
] as const) {}

@ObjectType()
export class CatalogProduct extends PickType(Product, [
  'id',
  'name',
  'slug',
  'price',
  'oldPrice',
  'gender',
  'isHit',
  'isNew',
  'category',
] as const) {
  @Field(() => [CatalogColor])
  colors!: CatalogColor[]

  @Field(() => [CatalogPhoto])
  photos!: CatalogPhoto[]

  @Field()
  isInStock!: boolean

  @Field(() => ProductRating)
  rating!: ProductRating
}

@ObjectType()
export class CatalogPage extends PageModel {
  @Field(() => [CatalogProduct])
  items!: CatalogProduct[]
}

@ObjectType()
export class ProductFilters {
  @Field(() => [Category])
  categories!: Category[]

  @Field(() => [PRODUCT_GENDER])
  genders!: ProductGender[]

  @Field(() => [Float])
  sizes!: number[]

  @Field(() => [String])
  colors!: string[]

  @Field(() => [String])
  materials!: string[]

  @Field(() => Int, { nullable: true })
  minPrice!: number | null

  @Field(() => Int, { nullable: true })
  maxPrice!: number | null
}
