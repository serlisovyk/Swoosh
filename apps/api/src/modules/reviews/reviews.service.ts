import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { rethrowAsFieldErrors } from '@/common/validation'
import { OrdersService } from '@/modules/orders'
import { CatalogService } from '@/modules/products'
import type { User } from '@/modules/users'
import { ReviewsRepository } from './reviews.repository'
import type { CreateReviewInput, ReviewInput } from './reviews.input'
import {
  FIELDS_BY_CONSTRAINT,
  NOT_RECEIVED_MESSAGE,
  REVIEW_NOT_FOUND_MESSAGE,
  REVIEWED_PRODUCT_NOT_FOUND_MESSAGE,
} from './reviews.constants'
import type { MyReview, OwnReview } from './reviews.types'

@Injectable()
export class ReviewsService {
  constructor(
    private readonly reviewsRepository: ReviewsRepository,
    private readonly catalogService: CatalogService,
    private readonly ordersService: OrdersService,
  ) {}

  async findMine(user: User, productId: string): Promise<MyReview> {
    const review = await this.reviewsRepository.findByAuthor(user.id, productId)

    if (review) return { canReview: false, review }

    const canReview =
      (await this.isOnSale(productId)) &&
      (await this.ordersService.hasCompletedOrderWithProduct(user, productId))

    return { canReview, review: null }
  }

  async create(
    user: User,
    { productId, rating, text }: CreateReviewInput,
  ): Promise<OwnReview> {
    const isOnSale = await this.isOnSale(productId)

    if (!isOnSale) {
      throw new NotFoundException(REVIEWED_PRODUCT_NOT_FOUND_MESSAGE)
    }

    const isReceived = await this.ordersService.hasCompletedOrderWithProduct(
      user,
      productId,
    )

    if (!isReceived) throw new ForbiddenException(NOT_RECEIVED_MESSAGE)

    return this.reviewsRepository
      .insert({
        userId: user.id,
        productId,
        rating,
        text,
        authorName: user.name,
      })
      .catch(rethrowAsFieldErrors(FIELDS_BY_CONSTRAINT))
  }

  async update(
    user: User,
    id: string,
    { rating, text }: ReviewInput,
  ): Promise<OwnReview> {
    const review = await this.reviewsRepository.updateOwn(id, user.id, {
      rating,
      text,
      authorName: user.name,
    })

    if (!review) throw new NotFoundException(REVIEW_NOT_FOUND_MESSAGE)

    return review
  }

  async delete(userId: string, id: string): Promise<void> {
    const isDeleted = await this.reviewsRepository.deleteOwn(id, userId)

    if (!isDeleted) throw new NotFoundException(REVIEW_NOT_FOUND_MESSAGE)
  }

  private async isOnSale(productId: string): Promise<boolean> {
    const idsOnSale = await this.catalogService.findIdsOnSale([productId])

    return idsOnSale.length > 0
  }
}
