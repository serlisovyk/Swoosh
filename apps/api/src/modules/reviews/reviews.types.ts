import { Field, ID, Int, ObjectType, registerEnumType } from '@nestjs/graphql'
import type { reviews } from './reviews.tables'
import { REVIEW_STATUS } from './reviews.constants'

export type ReviewStatus = (typeof REVIEW_STATUS)[keyof typeof REVIEW_STATUS]

registerEnumType(REVIEW_STATUS, { name: 'ReviewStatus' })

export type NewReviewRow = typeof reviews.$inferInsert

export type ReviewRow = typeof reviews.$inferSelect

export type ReviewChanges = Pick<ReviewRow, 'rating' | 'text' | 'authorName'>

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
