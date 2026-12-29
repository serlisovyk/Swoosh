import { ParseUUIDPipe } from '@nestjs/common'
import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql'
import { Throttle } from '@nestjs/throttler'
import { CurrentUser, Public } from '@/common/access'
import { IdArg } from '@/common/graphql'
import type { Page } from '@/common/pagination'
import { Roles, USER_ROLE, type User } from '@/modules/identity/users'
import { Upload } from '@/modules/platform/uploads'
import { ReviewModerationService } from './review-moderation.service'
import { ReviewsService } from './reviews.service'
import {
  AdminReviewsInput,
  CreateReviewInput,
  GuestReviewsInput,
  ReviewInput,
  ReviewsInput,
  ReviewUploadInput,
  ReviewVersionInput,
} from './reviews.input'
import {
  AdminReview,
  AdminReviewsPage,
  GuestReview,
  GuestReviewsPage,
  MyReview,
  OwnReview,
  Review,
  ReviewsPage,
} from './reviews.models'
import { REVIEW_STATUS } from './reviews.enums'
import { GUEST_REVIEWS_LIMIT } from './reviews.constants'

@Resolver()
export class ReviewsResolver {
  constructor(
    private readonly reviewsService: ReviewsService,
    private readonly reviewModerationService: ReviewModerationService,
  ) {}

  @Public()
  @Query(() => ReviewsPage, {
    description: 'The published reviews of a product on sale',
  })
  reviews(
    @Args('input', { description: 'The product, the order and the page' })
    input: ReviewsInput,
  ): Promise<Page<Review>> {
    return this.reviewsService.findPublishedPage(input)
  }

  @Query(() => MyReview, {
    description:
      'The review of a product by the signed-in user and whether one may be written',
  })
  myReview(
    @CurrentUser() user: User,
    @Args(
      'productId',
      { type: () => ID, description: 'The UUID of the product' },
      ParseUUIDPipe,
    )
    productId: string,
  ): Promise<MyReview> {
    return this.reviewsService.findMine(user, productId)
  }

  @Mutation(() => Upload, {
    description:
      'Gives a link to send a photo of a review to; for one who may review the product or has reviewed it',
  })
  createReviewUpload(
    @CurrentUser() user: User,
    @Args('input', { description: 'The product and the file' })
    input: ReviewUploadInput,
  ): Promise<Upload> {
    return this.reviewsService.createUpload(user, input)
  }

  @Mutation(() => Boolean, {
    description: 'Checks a sent photo, so that its id can go into photoIds',
  })
  async finishReviewUpload(
    @CurrentUser() { id: userId }: User,
    @IdArg() id: string,
  ): Promise<boolean> {
    await this.reviewsService.finishUpload(userId, id)

    return true
  }

  @Mutation(() => OwnReview, {
    description:
      'Writes a review of a product received in a completed order; it waits for the staff',
  })
  createReview(
    @CurrentUser() user: User,
    @Args('input', { description: 'The new review' }) input: CreateReviewInput,
  ): Promise<OwnReview> {
    return this.reviewsService.create(user, input)
  }

  @Mutation(() => OwnReview, {
    description: 'Changes an own review, which waits for the staff again',
  })
  updateReview(
    @CurrentUser() user: User,
    @IdArg() id: string,
    @Args('input', { description: 'The review as it should be' })
    input: ReviewInput,
  ): Promise<OwnReview> {
    return this.reviewsService.update(user, id, input)
  }

  @Mutation(() => Boolean, {
    description: 'Deletes an own review with its photos',
  })
  async deleteReview(
    @CurrentUser() { id: userId }: User,
    @IdArg() id: string,
  ): Promise<boolean> {
    await this.reviewsService.delete(userId, id)

    return true
  }

  @Roles(USER_ROLE.MANAGER, USER_ROLE.ADMIN)
  @Query(() => AdminReviewsPage, {
    description: 'The reviews of all users; for managers and administrators',
  })
  adminReviews(
    @Args('input', { description: 'The status and the page' })
    input: AdminReviewsInput,
  ): Promise<Page<AdminReview>> {
    return this.reviewModerationService.findPage(input)
  }

  @Public()
  @Throttle({ default: GUEST_REVIEWS_LIMIT })
  @Query(() => GuestReviewsPage, {
    description:
      'All reviews, with the text, the name and the photos of the published ones only; open to anyone',
  })
  guestReviews(
    @Args('input', { description: 'The status and the page' })
    input: GuestReviewsInput,
  ): Promise<Page<GuestReview>> {
    return this.reviewModerationService.findPageForGuest(input)
  }

  @Roles(USER_ROLE.MANAGER, USER_ROLE.ADMIN)
  @Mutation(() => AdminReview, {
    description:
      'Accepts a review for the shop, once no photo of it is pending; for managers and administrators',
  })
  publishReview(
    @CurrentUser() user: User,
    @IdArg() id: string,
    @Args('input', { description: 'The version that was read' }) {
      version,
    }: ReviewVersionInput,
  ): Promise<AdminReview> {
    return this.reviewModerationService.moderate(
      id,
      version,
      REVIEW_STATUS.PUBLISHED,
      user,
    )
  }

  @Roles(USER_ROLE.MANAGER, USER_ROLE.ADMIN)
  @Mutation(() => AdminReview, {
    description:
      'Keeps a review out of the shop; for managers and administrators',
  })
  rejectReview(
    @CurrentUser() user: User,
    @IdArg() id: string,
    @Args('input', { description: 'The version that was read' }) {
      version,
    }: ReviewVersionInput,
  ): Promise<AdminReview> {
    return this.reviewModerationService.moderate(
      id,
      version,
      REVIEW_STATUS.REJECTED,
      user,
    )
  }
}
