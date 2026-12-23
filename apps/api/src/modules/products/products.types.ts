import { Field, Float, ID, Int, ObjectType } from '@nestjs/graphql'
import { createPageType } from '@/common/pagination'
import { Category } from '@/modules/categories'
import type { productColors, products, productSizes } from './products.tables'
import type { ColorInput } from './products.input'

export type NewProductRow = typeof products.$inferInsert

export type ProductRow = typeof products.$inferSelect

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

  @Field()
  isHit!: boolean

  @Field()
  isNew!: boolean

  @Field()
  isWithdrawn!: boolean
}

@ObjectType()
export class ProductsPage extends createPageType(Product) {}

export interface ColorSizeRow {
  color: typeof productColors.$inferSelect
  size: typeof productSizes.$inferSelect
}

export interface ColorOfProduct extends ProductColor {
  productId: string
}
