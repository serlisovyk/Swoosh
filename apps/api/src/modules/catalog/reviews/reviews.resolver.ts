import { ParseUUIDPipe } from '@nestjs/common'
import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql'
import { CurrentUser, Public } from '@/common/access'
import { IdArg } from '@/common/graphql'
import type { Page } from '@/common/pagination'
import { Roles, USER_ROLE, type User } from '@/modules/identity/users'
import { Upload } from '@/modules/platform/uploads'
import { ReviewsService } from './reviews.service'
import {
  AdminReviewsInput,
  CreateReviewInput,
  ReviewInput,
  ReviewsInput,
  ReviewUploadInput,
  ReviewVersionInput,
} from './reviews.input'
import {
  AdminReview,
  AdminReviewsPage,
  MyReview,
  OwnReview,
  Review,
  ReviewsPage,
} from './reviews.models'
import { REVIEW_STATUS } from './reviews.enums'

@Resolver()
export class ReviewsResolver {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Public()
  @Query(() => ReviewsPage)
  reviews(@Args('input') input: ReviewsInput): Promise<Page<Review>> {
    return this.reviewsService.findPublishedPage(input)
  }

  @Query(() => MyReview)
  myReview(
    @CurrentUser() user: User,
    @Args('productId', { type: () => ID }, ParseUUIDPipe) productId: string,
  ): Promise<MyReview> {
    return this.reviewsService.findMine(user, productId)
  }

  @Mutation(() => Upload)
  createReviewUpload(
    @CurrentUser() user: User,
    @Args('input') input: ReviewUploadInput,
  ): Promise<Upload> {
    return this.reviewsService.createUpload(user, input)
  }

  @Mutation(() => Boolean)
  async finishReviewUpload(
    @CurrentUser() { id: userId }: User,
    @IdArg() id: string,
  ): Promise<boolean> {
    await this.reviewsService.finishUpload(userId, id)

    return true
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
    @CurrentUser() { id: userId }: User,
    @IdArg() id: string,
  ): Promise<boolean> {
    await this.reviewsService.delete(userId, id)

    return true
  }

  @Roles(USER_ROLE.MANAGER, USER_ROLE.ADMIN)
  @Query(() => AdminReviewsPage)
  adminReviews(
    @Args('input') input: AdminReviewsInput,
  ): Promise<Page<AdminReview>> {
    return this.reviewsService.findPage(input)
  }

  @Roles(USER_ROLE.MANAGER, USER_ROLE.ADMIN)
  @Mutation(() => AdminReview)
  publishReview(
    @IdArg() id: string,
    @Args('input') { version }: ReviewVersionInput,
  ): Promise<AdminReview> {
    return this.reviewsService.moderate(id, version, REVIEW_STATUS.PUBLISHED)
  }

  @Roles(USER_ROLE.MANAGER, USER_ROLE.ADMIN)
  @Mutation(() => AdminReview)
  rejectReview(
    @IdArg() id: string,
    @Args('input') { version }: ReviewVersionInput,
  ): Promise<AdminReview> {
    return this.reviewsService.moderate(id, version, REVIEW_STATUS.REJECTED)
  }
}
