import { Field, ID, Int, ObjectType } from '@nestjs/graphql'
import { PageModel } from '@/common/pagination'
import {
  PHOTO_STATE,
  PhotoSize,
  type PhotoState,
} from '@/modules/platform/photos'
import { REVIEW_STATUS, type ReviewStatus } from './reviews.enums'

@ObjectType()
export class ReviewPhoto {
  @Field(() => [PhotoSize])
  sizes!: PhotoSize[]
}

@ObjectType()
export class OwnReviewPhoto extends ReviewPhoto {
  @Field(() => ID)
  fileId!: string

  @Field(() => PHOTO_STATE)
  state!: PhotoState
}

@ObjectType()
export class Review {
  @Field(() => ID)
  id!: string

  @Field(() => Int)
  rating!: number

  @Field()
  text!: string

  @Field(() => String, { nullable: true })
  authorName!: string | null

  @Field(() => [ReviewPhoto])
  photos!: ReviewPhoto[]

  @Field()
  createdAt!: Date
}

@ObjectType()
export class ReviewsPage extends PageModel {
  @Field(() => [Review])
  items!: Review[]
}

@ObjectType()
export class OwnReview {
  @Field(() => ID)
  id!: string

  @Field(() => Int)
  rating!: number

  @Field()
  text!: string

  @Field(() => REVIEW_STATUS)
  status!: ReviewStatus

  @Field(() => [OwnReviewPhoto])
  photos!: OwnReviewPhoto[]

  @Field()
  createdAt!: Date
}

@ObjectType()
export class MyReview {
  @Field()
  canReview!: boolean

  @Field(() => OwnReview, { nullable: true })
  review!: OwnReview | null
}

@ObjectType()
export class ReviewedProduct {
  @Field(() => ID)
  id!: string

  @Field()
  name!: string

  @Field()
  slug!: string
}

@ObjectType()
export class AdminReview extends OwnReview {
  @Field(() => Int)
  version!: number

  @Field()
  updatedAt!: Date

  @Field(() => String, { nullable: true })
  authorName!: string | null

  @Field()
  authorEmail!: string

  @Field(() => ReviewedProduct)
  product!: ReviewedProduct
}

@ObjectType()
export class AdminReviewsPage extends PageModel {
  @Field(() => [AdminReview])
  items!: AdminReview[]
}
