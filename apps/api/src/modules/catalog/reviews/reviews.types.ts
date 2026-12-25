import { Field, ID, Int, ObjectType, registerEnumType } from '@nestjs/graphql'
import { PageModel } from '@/common/pagination'
import {
  PHOTO_STATE,
  PhotoSize,
  type PhotoState,
} from '@/modules/platform/photos'
import type { reviewPhotos, reviews } from './reviews.tables'
import { REVIEW_SORT, REVIEW_STATUS } from './reviews.constants'

export type ReviewStatus = (typeof REVIEW_STATUS)[keyof typeof REVIEW_STATUS]

registerEnumType(REVIEW_STATUS, { name: 'ReviewStatus' })

export type ReviewSort = (typeof REVIEW_SORT)[keyof typeof REVIEW_SORT]

registerEnumType(REVIEW_SORT, { name: 'ReviewSort' })

export type NewReviewRow = typeof reviews.$inferInsert

export type ReviewRow = typeof reviews.$inferSelect

export type NewReviewPhotoRow = typeof reviewPhotos.$inferInsert

export type ReviewPhotoRow = typeof reviewPhotos.$inferSelect

export type ReviewChanges = Pick<ReviewRow, 'rating' | 'text' | 'authorName'>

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

export interface PublicPhotoOfReview extends ReviewPhoto {
  reviewId: string
}

export interface PhotoOfReview extends OwnReviewPhoto {
  reviewId: string
}

export interface ReviewWithPhotos extends ReviewRow {
  photos: PhotoOfReview[]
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
