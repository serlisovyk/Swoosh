import { ParseUUIDPipe } from '@nestjs/common'
import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql'
import { CurrentUser } from '@/common/access'
import { IdArg } from '@/common/graphql'
import type { User } from '@/modules/users'
import { ReviewsService } from './reviews.service'
import { CreateReviewInput, ReviewInput } from './reviews.input'
import { MyReview, OwnReview } from './reviews.types'

@Resolver()
export class ReviewsResolver {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Query(() => MyReview)
  myReview(
    @CurrentUser() user: User,
    @Args('productId', { type: () => ID }, ParseUUIDPipe) productId: string,
  ): Promise<MyReview> {
    return this.reviewsService.findMine(user, productId)
  }

  @Mutation(() => OwnReview)
  createReview(
    @CurrentUser() user: User,
    @Args('input') input: CreateReviewInput,
  ): Promise<OwnReview> {
    return this.reviewsService.create(user, input)
  }

  @Mutation(() => OwnReview)
  updateReview(
    @CurrentUser() user: User,
    @IdArg() id: string,
    @Args('input') input: ReviewInput,
  ): Promise<OwnReview> {
    return this.reviewsService.update(user, id, input)
  }

  @Mutation(() => Boolean)
  async deleteReview(
    @CurrentUser() user: User,
    @IdArg() id: string,
  ): Promise<boolean> {
    await this.reviewsService.delete(user.id, id)

    return true
  }
}
