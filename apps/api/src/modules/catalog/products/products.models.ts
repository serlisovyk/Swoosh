import { Field, Float, ID, Int, ObjectType } from '@nestjs/graphql'
import { PageModel } from '@/common/pagination'
import { Category } from '@/modules/catalog/categories'
import { Photo } from '@/modules/platform/photos'
import { PRODUCT_GENDER, type ProductGender } from './products.enums'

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
