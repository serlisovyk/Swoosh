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
  @Field(() => [CatalogColor], { description: 'The colors by name' })
  colors!: CatalogColor[]

  @Field(() => [CatalogPhoto], {
    description: 'The first 5 photos that are processed, in their order',
  })
  photos!: CatalogPhoto[]

  @Field({ description: 'Whether any size of any color has pairs in stock' })
  isInStock!: boolean

  @Field(() => ProductRating, {
    description: 'What the published reviews rate the product',
  })
  rating!: ProductRating
}

@ObjectType()
export class CatalogPage extends PageModel {
  @Field(() => [CatalogProduct], { description: 'The cards of this page' })
  items!: CatalogProduct[]
}

@ObjectType()
export class ProductFilters {
  @Field(() => [Category], {
    description:
      'The categories that have a product on sale, by position, then by name',
  })
  categories!: Category[]

  @Field(() => [PRODUCT_GENDER], {
    description: 'Those of MEN, WOMEN and KIDS that would find a product',
  })
  genders!: ProductGender[]

  @Field(() => [Float], {
    description: 'The sizes that have pairs in stock, the smallest first',
  })
  sizes!: number[]

  @Field(() => [String], {
    description:
      'The names of the colors on sale, one spelling of each, at most 100',
  })
  colors!: string[]

  @Field(() => [String], {
    description: 'The materials on sale, one spelling of each, at most 100',
  })
  materials!: string[]

  @Field(() => Int, {
    nullable: true,
    description:
      'The lowest price on sale, in whole cents; null when nothing is on sale',
  })
  minPrice!: number | null

  @Field(() => Int, {
    nullable: true,
    description:
      'The highest price on sale, in whole cents; null when nothing is on sale',
  })
  maxPrice!: number | null
}
