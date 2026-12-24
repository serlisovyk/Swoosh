import {
  Field,
  Float,
  Int,
  ObjectType,
  PickType,
  registerEnumType,
} from '@nestjs/graphql'
import { createPageType } from '@/common/pagination'
import { Category } from '@/modules/categories'
import { PRODUCT_SORT } from './catalog.constants'
import {
  Product,
  ProductColor,
  ProductPhoto,
  ProductRating,
  type PhotoOfProduct,
  type RatingCountOfProduct,
} from './products.types'

export type ProductSort = (typeof PRODUCT_SORT)[keyof typeof PRODUCT_SORT]

registerEnumType(PRODUCT_SORT, { name: 'ProductSort' })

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
  'isHit',
  'isNew',
  'category',
] as const) {
  @Field(() => [CatalogColor])
  colors!: CatalogColor[]

  @Field(() => CatalogPhoto, { nullable: true })
  photo!: CatalogPhoto | null

  @Field()
  isInStock!: boolean

  @Field(() => ProductRating)
  rating!: ProductRating
}

@ObjectType()
export class CatalogPage extends createPageType(CatalogProduct) {}

@ObjectType()
export class ProductFilters {
  @Field(() => [Category])
  categories!: Category[]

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

export type PriceRange = Pick<ProductFilters, 'minPrice' | 'maxPrice'>

export interface ColorOfCatalogProduct extends CatalogColor {
  productId: string
}

export interface CatalogProductParts {
  colors: ColorOfCatalogProduct[]
  photos: PhotoOfProduct[]
  idsInStock: string[]
  categories: Category[]
  ratingCounts: RatingCountOfProduct[]
}
