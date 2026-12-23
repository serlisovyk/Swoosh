import {
  Field,
  Float,
  ID,
  Int,
  ObjectType,
  registerEnumType,
} from '@nestjs/graphql'
import { createPageType } from '@/common/pagination'
import { Category } from '@/modules/categories'
import type {
  productColors,
  productPhotos,
  products,
  productSizes,
} from './products.tables'
import type { ColorInput } from './products.input'
import { PHOTO_STATE } from './products.constants'

export type NewProductRow = typeof products.$inferInsert

export type ProductRow = typeof products.$inferSelect

export type NewPhotoRow = typeof productPhotos.$inferInsert

export type PhotoRow = typeof productPhotos.$inferSelect

export type PhotoState = (typeof PHOTO_STATE)[keyof typeof PHOTO_STATE]

registerEnumType(PHOTO_STATE, { name: 'PhotoState' })

export interface StoredPhotoSize {
  targetWidth: number
  width: number
  height: number
}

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
export class PhotoSize {
  @Field()
  url!: string

  @Field(() => Int)
  width!: number

  @Field(() => Int)
  height!: number
}

@ObjectType()
export class ProductPhoto {
  @Field(() => ID)
  fileId!: string

  @Field()
  alt!: string

  @Field(() => PHOTO_STATE)
  state!: PhotoState

  @Field(() => [PhotoSize])
  sizes!: PhotoSize[]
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

  @Field(() => Category)
  category!: Category

  @Field(() => [ProductColor])
  colors!: ProductColor[]

  @Field(() => [ProductPhoto])
  photos!: ProductPhoto[]

  @Field()
  isHit!: boolean

  @Field()
  isNew!: boolean

  @Field()
  isWithdrawn!: boolean
}

@ObjectType()
export class ProductsPage extends createPageType(Product) {}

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

export interface ColorOfProduct extends ProductColor {
  productId: string
}

export interface PhotoOfProduct extends ProductPhoto {
  productId: string
}
