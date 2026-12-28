import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { FIELD_ERROR_CODE } from '@swoosh/shared'
import { toPageWindow, type Page } from '@/common/pagination'
import { ValidationException } from '@/common/validation'
import { ProductsService } from '@/modules/catalog/products'
import { UsersService } from '@/modules/identity/users'
import { ReviewsRepository } from './reviews.repository'
import type { AdminReviewsInput } from './reviews.input'
import type { AdminReview } from './reviews.models'
import { toAdminReviews, toOwnReviews } from './reviews.utils'
import type { ReviewStatus } from './reviews.enums'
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
  ) {}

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
}
