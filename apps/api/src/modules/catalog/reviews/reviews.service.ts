import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { DatabaseService, type Transaction } from '@/common/database'
import { toPageWindow, type Page } from '@/common/pagination'
import { TelegramService } from '@/common/telegram'
import { rethrowAsFieldErrors } from '@/common/validation'
import { CatalogService, ProductsService } from '@/modules/catalog/products'
import type { User } from '@/modules/identity/users'
import {
  NOTIFICATION_EVENT,
  NotificationsService,
} from '@/modules/platform/notifications'
import { UploadsService, type Upload } from '@/modules/platform/uploads'
import { OrdersService } from '@/modules/sales/orders'
import { ReviewsRepository } from './reviews.repository'
import type {
  CreateReviewInput,
  ReviewInput,
  ReviewsInput,
  ReviewUploadInput,
} from './reviews.input'
import type { MyReview, OwnReview, Review } from './reviews.models'
import { toReviews } from './reviews.utils'
import { REVIEW_STATUS, type ReviewStatus } from './reviews.enums'
import {
  FIELDS_BY_CONSTRAINT,
  REVIEW_NOT_FOUND_MESSAGE,
} from './reviews.constants'
import type { ReviewRow } from './reviews.types'
import { ReviewPhotosService } from './photos'

@Injectable()
export class ReviewsService {
  constructor(
    private readonly reviewsRepository: ReviewsRepository,
    private readonly reviewPhotosService: ReviewPhotosService,
    private readonly uploadsService: UploadsService,
    private readonly databaseService: DatabaseService,
    private readonly catalogService: CatalogService,
    private readonly productsService: ProductsService,
    private readonly ordersService: OrdersService,
    private readonly telegramService: TelegramService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async findPublishedPage({
    productId,
    sort,
    ...input
  }: ReviewsInput): Promise<Page<Review>> {
    const isOnSale = await this.isOnSale(productId)

    if (!isOnSale) return { items: [], total: 0 }

    const { items, total } = await this.reviewsRepository.findPublishedPage(
      productId,
      sort,
      toPageWindow(input),
    )

    const reviewIds = items.map(({ id }) => id)

    const photos = await this.reviewPhotosService.findPublished(reviewIds)

    return { items: toReviews(items, photos), total }
  }

  countPending(): Promise<number> {
    return this.reviewsRepository.countPending()
  }

  async findMine(user: User, productId: string): Promise<MyReview> {
    const review = await this.reviewsRepository.findByAuthor(user.id, productId)

    if (review) {
      const ownReview = await this.loadOwnReview(review)

      return { canReview: false, review: ownReview }
    }

    const isOnSale = await this.isOnSale(productId)

    if (!isOnSale) return { canReview: false, review: null }

    const canReview = await this.ordersService.hasCompletedOrderWithProduct(
      user,
      productId,
    )

    return { canReview, review: null }
  }

  async createUpload(
    user: User,
    { productId, ...input }: ReviewUploadInput,
  ): Promise<Upload> {
    const { id: userId } = user

    const review = await this.reviewsRepository.findByAuthor(userId, productId)

    if (!review) await this.requireRightToReview(user, productId)

    return this.uploadsService.createUpload(input, userId)
  }

  async finishUpload(userId: string, id: string): Promise<void> {
    await this.uploadsService.finishPrivateUpload(id, userId)
  }

  async create(
    user: User,
    { productId, rating, text, photoIds }: CreateReviewInput,
  ): Promise<OwnReview> {
    const { id: userId, name: authorName } = user

    await this.requireRightToReview(user, productId)

    const row = { userId, productId, rating, text, authorName }

    const created = await this.databaseService.db
      .transaction(async (transaction) => {
        const review = await this.reviewsRepository.insert(row, transaction)

        await this.reviewPhotosService.save(
          review.id,
          userId,
          photoIds ?? [],
          transaction,
        )

        await this.announceReview(review, transaction)

        return review
      })
      .catch(rethrowAsFieldErrors(FIELDS_BY_CONSTRAINT))

    return this.loadOwnReview(created)
  }

  async update(
    user: User,
    id: string,
    { rating, text, photoIds }: ReviewInput,
  ): Promise<OwnReview> {
    const { id: userId, name: authorName } = user

    const changes = { rating, text, authorName }

    const updated = await this.databaseService.db.transaction(
      async (transaction) => {
        const before = await this.reviewsRepository.lockOwn(
          id,
          userId,
          transaction,
        )

        const review = await this.reviewsRepository.updateOwn(
          id,
          userId,
          changes,
          transaction,
        )

        if (!review) throw new NotFoundException(REVIEW_NOT_FOUND_MESSAGE)

        if (photoIds) {
          await this.reviewPhotosService.save(id, userId, photoIds, transaction)
        }

        await this.announceReview(review, transaction, before?.status)

        return review
      },
    )

    return this.loadOwnReview(updated)
  }

  async delete(userId: string, id: string): Promise<void> {
    await this.databaseService.db.transaction(async (transaction) => {
      const review = await this.reviewsRepository.lockOwn(
        id,
        userId,
        transaction,
      )

      if (!review) throw new NotFoundException(REVIEW_NOT_FOUND_MESSAGE)

      await this.reviewPhotosService.save(id, userId, [], transaction)

      await this.reviewsRepository.delete(id, transaction)
    })
  }

  async discardPhotosOfAuthor(
    userId: string,
    transaction: Transaction,
  ): Promise<void> {
    const reviewIds = await this.reviewsRepository.lockIdsByAuthor(
      userId,
      transaction,
    )

    await this.reviewPhotosService.discard(reviewIds, userId, transaction)
  }

  private async announceReview(
    { id, productId, rating }: ReviewRow,
    transaction: Transaction,
    statusBefore?: ReviewStatus,
  ): Promise<void> {
    const [product] = await this.productsService.findNames(
      [productId],
      transaction,
    )

    if (!product) return

    const message = { productName: product.name, rating }

    await this.telegramService.sendReview(message, transaction)

    if (statusBefore === REVIEW_STATUS.PENDING) return

    const notification = {
      event: NOTIFICATION_EVENT.REVIEW_PENDING,
      subjectId: id,
      subjectName: product.name,
    }

    await this.notificationsService.add(notification, transaction)
  }

  private async loadOwnReview(row: ReviewRow): Promise<OwnReview> {
    const photos = await this.reviewPhotosService.findByReviewIds([row.id])

    return { ...row, photos }
  }

  private async requireRightToReview(
    user: User,
    productId: string,
  ): Promise<void> {
    const isOnSale = await this.isOnSale(productId)

    if (!isOnSale) {
      throw new NotFoundException('Product not found')
    }

    const isReceived = await this.ordersService.hasCompletedOrderWithProduct(
      user,
      productId,
    )

    if (!isReceived) {
      throw new ForbiddenException('The product was not received')
    }
  }

  private async isOnSale(productId: string): Promise<boolean> {
    const idsOnSale = await this.catalogService.findIdsOnSale([productId])

    return idsOnSale.length > 0
  }
}
