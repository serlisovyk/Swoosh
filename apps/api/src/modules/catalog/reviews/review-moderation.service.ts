import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { FIELD_ERROR_CODE } from '@swoosh/shared'
import { DatabaseService, type Transaction } from '@/common/database'
import { toPageWindow, type Page } from '@/common/pagination'
import { ValidationException } from '@/common/validation'
import { ProductsService } from '@/modules/catalog/products'
import { UsersService, type User } from '@/modules/identity/users'
import { JournalService } from '@/modules/platform/journal'
import { ReviewsRepository } from './reviews.repository'
import type { AdminReviewsInput, GuestReviewsInput } from './reviews.input'
import type { AdminReview, GuestReview } from './reviews.models'
import {
  toAdminReviews,
  toGuestReviews,
  toOwnReviews,
  toReviews,
  toStatusEntry,
} from './reviews.utils'
import { REVIEW_STATUS, type ReviewStatus } from './reviews.enums'
import { REVIEW_NOT_FOUND_MESSAGE } from './reviews.constants'
import type { ReviewRow } from './reviews.types'
import { ReviewPhotosService } from './photos'

@Injectable()
export class ReviewModerationService {
  constructor(
    private readonly reviewsRepository: ReviewsRepository,
    private readonly reviewPhotosService: ReviewPhotosService,
    private readonly productsService: ProductsService,
    private readonly usersService: UsersService,
    private readonly journalService: JournalService,
    private readonly databaseService: DatabaseService,
  ) {}

  async findPage({
    status,
    ...input
  }: AdminReviewsInput): Promise<Page<AdminReview>> {
    const { items, total } = await this.reviewsRepository.findPage(
      status,
      toPageWindow(input),
    )

    const reviews = await this.loadAdminReviews(items)

    return { items: reviews, total }
  }

  async findPageForGuest({
    status,
    ...input
  }: GuestReviewsInput): Promise<Page<GuestReview>> {
    const { items, total } = await this.reviewsRepository.findPage(
      status,
      toPageWindow(input),
    )

    const reviews = await this.loadGuestReviews(items)

    return { items: reviews, total }
  }

  async moderate(
    id: string,
    version: number,
    status: ReviewStatus,
    author: User,
  ): Promise<AdminReview> {
    const row = await this.databaseService.db.transaction(
      async (transaction) => {
        const locked = await this.reviewsRepository.lockById(id, transaction)

        if (!locked) throw new NotFoundException(REVIEW_NOT_FOUND_MESSAGE)

        if (locked.version !== version) {
          throw new ValidationException({ version: FIELD_ERROR_CODE.CHANGED })
        }

        const updated = await this.reviewsRepository.setStatus(
          id,
          status,
          transaction,
        )

        if (!updated) {
          throw new ConflictException('The photos are not processed yet')
        }

        if (locked.status !== status) {
          await this.recordStatus(locked, status, author, transaction)
        }

        return updated
      },
    )

    const [review] = await this.loadAdminReviews([row])

    if (!review) throw new NotFoundException(REVIEW_NOT_FOUND_MESSAGE)

    return review
  }

  private async recordStatus(
    review: ReviewRow,
    status: ReviewStatus,
    author: User,
    transaction: Transaction,
  ): Promise<void> {
    const [product] = await this.productsService.findNames(
      [review.productId],
      transaction,
    )

    if (!product) return

    const entry = toStatusEntry(review, product.name, status)

    await this.journalService.add(entry, author, transaction)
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

  private async loadGuestReviews(rows: ReviewRow[]): Promise<GuestReview[]> {
    const publishedRows = rows.filter(
      ({ status }) => status === REVIEW_STATUS.PUBLISHED,
    )
    const publishedIds = publishedRows.map(({ id }) => id)
    const productIds = rows.map(({ productId }) => productId)

    const [products, photos] = await Promise.all([
      this.productsService.findNames(productIds),
      this.reviewPhotosService.findPublished(publishedIds),
    ])

    const publishedReviews = toReviews(publishedRows, photos)

    return toGuestReviews(rows, publishedReviews, products)
  }
}
