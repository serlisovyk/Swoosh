import { Field, ID, Int, ObjectType, PickType } from '@nestjs/graphql'
import { PageModel } from '@/common/pagination'
import {
  PHOTO_STATE,
  PhotoSize,
  type PhotoState,
} from '@/modules/platform/photos'
import { REVIEW_STATUS, type ReviewStatus } from './reviews.enums'

@ObjectType()
export class ReviewPhoto {
  @Field(() => [PhotoSize], {
    description:
      'The picture in several widths by links that expire in an hour; empty unless it is ready',
  })
  sizes!: PhotoSize[]
}

@ObjectType()
export class OwnReviewPhoto extends ReviewPhoto {
  @Field(() => ID, {
    description: 'The UUID of the upload, to keep the photo in photoIds',
  })
  fileId!: string

  @Field(() => PHOTO_STATE, {
    description:
      'Where the processing of the picture stands: pending, ready or failed',
  })
  state!: PhotoState
}

@ObjectType()
export class Review {
  @Field(() => ID, { description: 'The UUID of the review' })
  id!: string

  @Field(() => Int, {
    description: 'The rating of the product, from 1 to 5 stars',
  })
  rating!: number

  @Field({ description: 'The text of the review, plain, with its line breaks' })
  text!: string

  @Field(() => String, {
    nullable: true,
    description:
      'The first name and the initial of the last one, as the account had them when the review was last written; null without a name',
  })
  authorName!: string | null

  @Field(() => [ReviewPhoto], {
    description: 'The processed photos, in the order of the author',
  })
  photos!: ReviewPhoto[]

  @Field({ description: 'When the review was first written' })
  createdAt!: Date
}

@ObjectType()
export class ReviewsPage extends PageModel {
  @Field(() => [Review], { description: 'The published reviews of this page' })
  items!: Review[]
}

@ObjectType()
export class OwnReview {
  @Field(() => ID, { description: 'The UUID of the review' })
  id!: string

  @Field(() => Int, {
    description: 'The rating of the product, from 1 to 5 stars',
  })
  rating!: number

  @Field({ description: 'The text of the review, plain, with its line breaks' })
  text!: string

  @Field(() => REVIEW_STATUS, {
    description: 'Where the review stands in the check of the staff',
  })
  status!: ReviewStatus

  @Field(() => [OwnReviewPhoto], {
    description: 'Every photo of the review, in the order of the author',
  })
  photos!: OwnReviewPhoto[]

  @Field({ description: 'When the review was first written' })
  createdAt!: Date
}

@ObjectType()
export class MyReview {
  @Field({
    description:
      'Whether createReview would accept a review: the product is on sale, the user has received it and has not reviewed it',
  })
  canReview!: boolean

  @Field(() => OwnReview, {
    nullable: true,
    description: 'The review of this user; null without one',
  })
  review!: OwnReview | null
}

@ObjectType()
export class ReviewedProduct {
  @Field(() => ID, { description: 'The UUID of the product' })
  id!: string

  @Field({ description: 'The name of the product' })
  name!: string

  @Field({ description: 'The part of the address that names the product' })
  slug!: string
}

@ObjectType()
export class AdminReview extends OwnReview {
  @Field(() => Int, {
    description:
      'Grows when the author changes the review or a photo of it is processed',
  })
  version!: number

  @Field({ description: 'When the author last wrote or changed the review' })
  updatedAt!: Date

  @Field(() => String, {
    nullable: true,
    description:
      'The full name of the author, as the account had it when the review was last written; null without a name',
  })
  authorName!: string | null

  @Field({ description: 'The email of the account of the author' })
  authorEmail!: string

  @Field(() => ReviewedProduct, {
    description: 'The product that the review is of',
  })
  product!: ReviewedProduct
}

@ObjectType()
export class AdminReviewsPage extends PageModel {
  @Field(() => [AdminReview], {
    description:
      'The reviews of this page, the last written or changed by the author first',
  })
  items!: AdminReview[]
}

@ObjectType()
export class GuestReviewContent extends PickType(Review, [
  'text',
  'authorName',
  'photos',
] as const) {}

@ObjectType()
export class GuestReview extends PickType(AdminReview, [
  'id',
  'rating',
  'status',
  'createdAt',
  'updatedAt',
  'product',
] as const) {
  @Field(() => GuestReviewContent, {
    nullable: true,
    description:
      'What the shop shows of the review; null unless the review is published',
  })
  published!: GuestReviewContent | null
}

@ObjectType()
export class GuestReviewsPage extends PageModel {
  @Field(() => [GuestReview], {
    description:
      'The reviews of this page, the last written or changed by the author first',
  })
  items!: GuestReview[]
}
