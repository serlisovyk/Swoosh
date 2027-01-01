import { Field, Float, ID, Int, ObjectType } from '@nestjs/graphql'
import { PageModel } from '@/common/pagination'
import { Category } from '@/modules/catalog/categories'
import { Photo } from '@/modules/platform/photos'
import { PRODUCT_GENDER, type ProductGender } from './products.enums'

@ObjectType()
export class ProductSize {
  @Field(() => ID, {
    description:
      'The UUID of one size of one color: what a cart and an order point to',
  })
  id!: string

  @Field(() => Float, { description: 'The shoe size, such as 42.5' })
  size!: number

  @Field(() => Int, {
    description: 'How many pairs are in stock; 0 is sold out',
  })
  stock!: number
}

@ObjectType()
export class ProductColor {
  @Field(() => ID, { description: 'The UUID of the color of this product' })
  id!: string

  @Field({ description: 'The name of the color, unique within the product' })
  name!: string

  @Field({ description: 'The color as #rrggbb, for the swatch' })
  hex!: string

  @Field(() => [ProductSize], {
    description:
      'The sizes of the color, the smallest first, sold out ones included',
  })
  sizes!: ProductSize[]
}

@ObjectType()
export class ProductPhoto extends Photo {}

@ObjectType()
export class RatingCount {
  @Field(() => Int, { description: 'A rating, from 1 to 5 stars' })
  rating!: number

  @Field(() => Int, {
    description: 'How many published reviews gave this rating',
  })
  count!: number
}

@ObjectType()
export class ProductRating {
  @Field(() => Float, {
    nullable: true,
    description:
      'The mean rating of the published reviews, rounded to one decimal; null without one',
  })
  average!: number | null

  @Field(() => Int, { description: 'How many published reviews there are' })
  count!: number

  @Field(() => [RatingCount], {
    description: 'The count of every rating from 5 down to 1, zeros included',
  })
  breakdown!: RatingCount[]
}

@ObjectType()
export class Product {
  @Field(() => ID, { description: 'The UUID of the product' })
  id!: string

  @Field({ description: 'The name of the model' })
  name!: string

  @Field({
    description:
      'The part of the address that names the product: small Latin letters, digits and single hyphens',
  })
  slug!: string

  @Field({ description: 'The text about the product' })
  description!: string

  @Field(() => Int, {
    description: 'The price to pay for a pair, in whole cents',
  })
  price!: number

  @Field(() => Int, {
    nullable: true,
    description:
      'The price before the discount, in whole cents, above price; null without a discount',
  })
  oldPrice!: number | null

  @Field(() => String, {
    nullable: true,
    description: 'The material of the pair; null when not stated',
  })
  material!: string | null

  @Field(() => PRODUCT_GENDER, { description: 'Whom the pair is made for' })
  gender!: ProductGender

  @Field(() => String, {
    nullable: true,
    description: 'The country where the pair is made; null when not stated',
  })
  country!: string | null

  @Field(() => Int, {
    nullable: true,
    description: 'The year the model was released; null when not stated',
  })
  releaseYear!: number | null

  @Field(() => Category, { description: 'The category of the product' })
  category!: Category

  @Field(() => [ProductColor], {
    description: 'The colors by name, each with its sizes',
  })
  colors!: ProductColor[]

  @Field(() => [ProductPhoto], {
    description:
      'All photos in the order the shop shows them, those not processed yet included',
  })
  photos!: ProductPhoto[]

  @Field(() => ProductRating, {
    description: 'What the published reviews rate the product',
  })
  rating!: ProductRating

  @Field({ description: 'Whether the shop marks the product as a hit' })
  isHit!: boolean

  @Field({ description: 'Whether the shop marks the product as new' })
  isNew!: boolean

  @Field({
    description:
      'Whether the product is not on sale: a draft, or taken off sale',
  })
  isWithdrawn!: boolean

  @Field(() => Date, {
    nullable: true,
    description: 'When the product first went on sale; null for a draft',
  })
  publishedAt!: Date | null

  @Field(() => Int, {
    description:
      'Grows by 1 with every updateProduct, never with stock or an order',
  })
  version!: number
}

@ObjectType()
export class ProductsPage extends PageModel {
  @Field(() => [Product], {
    description:
      'The products of this page, drafts and withdrawn ones included, in the chosen order',
  })
  items!: Product[]
}
