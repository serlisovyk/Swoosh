import { Field, ID, InputType, Int } from '@nestjs/graphql'
import { Transform } from 'class-transformer'
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator'
import {
  REVIEW_RATING_MAX,
  REVIEW_RATING_MIN,
  REVIEW_TEXT_MAX_LENGTH,
} from '@swoosh/shared'
import { PaginationInput } from '@/common/pagination'
import { trimText } from '@/shared/utils'
import { REVIEW_SORT, REVIEW_STATUS } from './reviews.constants'
import type { ReviewSort, ReviewStatus } from './reviews.types'

@InputType()
export class ReviewInput {
  @Field(() => Int)
  @IsInt()
  @Min(REVIEW_RATING_MIN)
  @Max(REVIEW_RATING_MAX)
  rating!: number

  @Field()
  @Transform(({ value }) => trimText(value))
  @IsNotEmpty()
  @MaxLength(REVIEW_TEXT_MAX_LENGTH)
  text!: string
}

@InputType()
export class CreateReviewInput extends ReviewInput {
  @Field(() => ID)
  @IsUUID()
  productId!: string
}

@InputType()
export class ReviewVersionInput {
  @Field(() => Int)
  @IsInt()
  @Min(1)
  version!: number
}

@InputType()
export class AdminReviewsInput extends PaginationInput {
  @Field(() => REVIEW_STATUS, { nullable: true })
  @IsOptional()
  @IsEnum(REVIEW_STATUS)
  status?: ReviewStatus | null
}

@InputType()
export class ReviewsInput extends PaginationInput {
  @Field(() => ID)
  @IsUUID()
  productId!: string

  @Field(() => REVIEW_SORT, { defaultValue: REVIEW_SORT.NEWEST })
  @IsEnum(REVIEW_SORT)
  sort!: ReviewSort
}
