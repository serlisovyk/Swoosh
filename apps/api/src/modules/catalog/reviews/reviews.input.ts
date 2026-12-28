import { Field, ID, InputType, Int } from '@nestjs/graphql'
import {
  ArrayMaxSize,
  ArrayUnique,
  IsArray,
  IsEnum,
  IsInt,
  IsOptional,
  IsUUID,
  Max,
  Min,
} from 'class-validator'
import {
  REVIEW_PHOTOS_MAX,
  REVIEW_RATING_MAX,
  REVIEW_RATING_MIN,
  REVIEW_TEXT_MAX_LENGTH,
} from '@swoosh/shared'
import { PaginationInput } from '@/common/pagination'
import { TextField } from '@/common/validation'
import { UploadInput } from '@/modules/platform/uploads'
import {
  REVIEW_SORT,
  REVIEW_STATUS,
  type ReviewSort,
  type ReviewStatus,
} from './reviews.enums'

@InputType()
export class ReviewInput {
  @Field(() => [ID], {
    nullable: true,
    description:
      'The ids of finished uploads, in the order to show; null or left out keeps the photos, [] removes all',
  })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(REVIEW_PHOTOS_MAX)
  @ArrayUnique()
  @IsUUID(undefined, { each: true })
  photoIds?: string[] | null

  @Field(() => Int, {
    description: 'The rating of the product, from 1 to 5 stars',
  })
  @IsInt()
  @Min(REVIEW_RATING_MIN)
  @Max(REVIEW_RATING_MAX)
  rating!: number

  @TextField(REVIEW_TEXT_MAX_LENGTH, {
    description: 'The text of the review, plain',
  })
  text!: string
}

@InputType()
export class CreateReviewInput extends ReviewInput {
  @Field(() => ID, { description: 'The UUID of the reviewed product' })
  @IsUUID()
  productId!: string
}

@InputType()
export class ReviewUploadInput extends UploadInput {
  @Field(() => ID, {
    description: 'The UUID of the product whose review gets the photo',
  })
  @IsUUID()
  productId!: string
}

@InputType()
export class ReviewVersionInput {
  @Field(() => Int, {
    description:
      'The version that was read; a review changed since is not decided on',
  })
  @IsInt()
  @Min(1)
  version!: number
}

@InputType()
export class AdminReviewsInput extends PaginationInput {
  @Field(() => REVIEW_STATUS, {
    nullable: true,
    description: 'Only reviews of this status; null or left out gives all',
  })
  @IsOptional()
  @IsEnum(REVIEW_STATUS)
  status?: ReviewStatus | null
}

@InputType()
export class GuestReviewsInput extends AdminReviewsInput {}

@InputType()
export class ReviewsInput extends PaginationInput {
  @Field(() => ID, { description: 'The UUID of the product' })
  @IsUUID()
  productId!: string

  @Field(() => REVIEW_SORT, {
    defaultValue: REVIEW_SORT.NEWEST,
    description: 'The order of the reviews',
  })
  @IsEnum(REVIEW_SORT)
  sort!: ReviewSort
}
