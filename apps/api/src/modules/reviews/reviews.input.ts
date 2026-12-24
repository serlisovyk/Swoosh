import { Field, ID, InputType, Int } from '@nestjs/graphql'
import { Transform } from 'class-transformer'
import { IsInt, IsNotEmpty, IsUUID, Max, MaxLength, Min } from 'class-validator'
import {
  REVIEW_RATING_MAX,
  REVIEW_RATING_MIN,
  REVIEW_TEXT_MAX_LENGTH,
} from '@swoosh/shared'
import { trimText } from '@/shared/utils'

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
