import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { FIELD_ERROR_CODE } from '@swoosh/shared'
import { DatabaseService, type Transaction } from '@/common/database'
import { toPageWindow, type Page } from '@/common/pagination'
import { TelegramService } from '@/common/telegram'
import { rethrowAsFieldErrors, ValidationException } from '@/common/validation'
import { CatalogService, ProductsService } from '@/modules/catalog/products'
import { UsersService, type User } from '@/modules/identity/users'
import { UploadsService, type Upload } from '@/modules/platform/uploads'
import { OrdersService } from '@/modules/sales/orders'
import { ReviewsRepository } from './reviews.repository'
import type {
  AdminReviewsInput,
  CreateReviewInput,
  ReviewInput,
  ReviewsInput,
  ReviewUploadInput,
} from './reviews.input'
import type { AdminReview, MyReview, OwnReview, Review } from './reviews.models'
import { toAdminReviews, toOwnReviews, toReviews } from './reviews.utils'
import type { ReviewStatus } from './reviews.enums'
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
    private readonly usersService: UsersService,
    private readonly telegramService: TelegramService,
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
      return { canReview: false, review: await this.loadOwnReview(review) }
    }

    const canReview =
      (await this.isOnSale(productId)) &&
      (await this.ordersService.hasCompletedOrderWithProduct(user, productId))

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

        await this.queueReviewMessage(review, transaction)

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

        await this.queueReviewMessage(review, transaction)

        return review
      },
    )

    return this.loadOwnReview(updated)
  }

  async delete(userId: string, id: string): Promise<void> {
    await this.databaseService.db.transaction(async (transaction) => {
      const isFound = await this.reviewsRepository.lockOwn(
        id,
        userId,
        transaction,
      )

      if (!isFound) throw new NotFoundException(REVIEW_NOT_FOUND_MESSAGE)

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

    for (const reviewId of reviewIds) {
      await this.reviewPhotosService.save(reviewId, userId, [], transaction)
    }
  }

  async findPage({
    status,
    ...input
  }: AdminReviewsInput): Promise<Page<AdminReview>> {
    const { items, total } = await this.reviewsRepository.findPage(
      status,
      toPageWindow(input),
    )

    return { items: await this.loadAdminReviews(items), total }
  }

  async moderate(
    id: string,
    version: number,
    status: ReviewStatus,
  ): Promise<AdminReview> {
    const row = await this.reviewsRepository.setStatus(id, version, status)

    const [review] = await this.loadAdminReviews(row ? [row] : [])

    if (review) return review

    const currentVersion = await this.reviewsRepository.findVersion(id)

    if (currentVersion === undefined) {
      throw new NotFoundException(REVIEW_NOT_FOUND_MESSAGE)
    }

    if (currentVersion !== version) {
      throw new ValidationException({ version: FIELD_ERROR_CODE.CHANGED })
    }

    throw new ConflictException('The photos are not processed yet')
  }

  private async queueReviewMessage(
    { productId, rating }: ReviewRow,
    transaction: Transaction,
  ): Promise<void> {
    const [product] = await this.productsService.findNames(
      [productId],
      transaction,
    )

    if (!product) return

    const message = { productName: product.name, rating }

    await this.telegramService.sendReview(message, transaction)
  }

  private async loadOwnReview(row: ReviewRow): Promise<OwnReview> {
    const photos = await this.reviewPhotosService.findByReviewIds([row.id])

    return { ...row, photos }
  }

  private async loadAdminReviews(rows: ReviewRow[]): Promise<AdminReview[]> {
    const reviewIds = rows.map(({ id }) => id)
    const userIds = rows.map(({ userId }) => userId)
    const productIds = rows.map(({ productId }) => productId)

    const [authors, products, photos] = await Promise.all([
      this.usersService.findByIds(userIds),
      this.productsService.findNames(productIds),
      this.reviewPhotosService.findByReviewIds(reviewIds),
    ])

    return toAdminReviews(toOwnReviews(rows, photos), authors, products)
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
