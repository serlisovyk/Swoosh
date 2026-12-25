import {
  Field,
  Float,
  ID,
  Int,
  ObjectType,
  registerEnumType,
} from '@nestjs/graphql'
import { PageModel } from '@/common/pagination'
import { Category } from '@/modules/catalog/categories'
import { Photo } from '@/modules/platform/photos'
import type {
  productColors,
  productPhotos,
  products,
  productSizes,
} from './products.tables'
import type { ColorInput } from './products.input'
import { PRODUCT_GENDER } from './products.constants'

export type ProductGender = (typeof PRODUCT_GENDER)[keyof typeof PRODUCT_GENDER]

registerEnumType(PRODUCT_GENDER, { name: 'ProductGender' })

export interface ReturnedStock {
  sizeId: string | null
  quantity: number
}

export type ProductSlugRow = Pick<ProductRow, 'id' | 'slug'>

export type NewProductRow = typeof products.$inferInsert

export type ProductRow = typeof products.$inferSelect

export type ProductName = Pick<ProductRow, 'id' | 'name' | 'slug'>

export type NewPhotoRow = typeof productPhotos.$inferInsert

export type PhotoRow = typeof productPhotos.$inferSelect

export interface ColorToSave extends ColorInput {
  id: string
}

@ObjectType()
export class ProductSize {
  @Field(() => ID)
  id!: string

  @Field(() => Float)
  size!: number

  @Field(() => Int)
  stock!: number
}

@ObjectType()
export class ProductColor {
  @Field(() => ID)
  id!: string

  @Field()
  name!: string

  @Field()
  hex!: string

  @Field(() => [ProductSize])
  sizes!: ProductSize[]
}

@ObjectType()
export class ProductPhoto extends Photo {}

@ObjectType()
export class RatingCount {
  @Field(() => Int)
  rating!: number

  @Field(() => Int)
  count!: number
}

@ObjectType()
export class ProductRating {
  @Field(() => Float, { nullable: true })
  average!: number | null

  @Field(() => Int)
  count!: number

  @Field(() => [RatingCount])
  breakdown!: RatingCount[]
}

export interface RatingCountOfProduct extends RatingCount {
  productId: string
}

@ObjectType()
export class Product {
  @Field(() => ID)
  id!: string

  @Field()
  name!: string

  @Field()
  slug!: string

  @Field()
  description!: string

  @Field(() => Int)
  price!: number

  @Field(() => Int, { nullable: true })
  oldPrice!: number | null

  @Field(() => String, { nullable: true })
  material!: string | null

  @Field(() => PRODUCT_GENDER)
  gender!: ProductGender

  @Field(() => String, { nullable: true })
  country!: string | null

  @Field(() => Int, { nullable: true })
  releaseYear!: number | null

  @Field(() => Category)
  category!: Category

  @Field(() => [ProductColor])
  colors!: ProductColor[]

  @Field(() => [ProductPhoto])
  photos!: ProductPhoto[]

  @Field(() => ProductRating)
  rating!: ProductRating

  @Field()
  isHit!: boolean

  @Field()
  isNew!: boolean

  @Field()
  isWithdrawn!: boolean
}

@ObjectType()
export class ProductsPage extends PageModel {
  @Field(() => [Product])
  items!: Product[]
}

export type SizeRow = typeof productSizes.$inferSelect

export interface ColorSizeRow {
  color: typeof productColors.$inferSelect
  size: SizeRow
}

export interface ProductSizeRows extends ColorSizeRow {
  product: ProductRow
}

export interface SizeWithProduct
  extends
    ProductSize,
    Pick<ProductRow, 'name' | 'slug' | 'price' | 'oldPrice' | 'isWithdrawn'> {
  color: string
  photo: ProductPhoto | null
}

export interface LockedSizes {
  sizes: SizeWithProduct[]
  productIdBySizeId: Map<string, string>
}

export interface TakenStock {
  sizeId: string
  quantity: number
}

export interface ColorOfProduct extends ProductColor {
  productId: string
}

export interface PhotoOfProduct extends ProductPhoto {
  productId: string
}
