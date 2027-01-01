import { Injectable } from '@nestjs/common'
import { and, desc, eq, notExists, sql, type SQL } from 'drizzle-orm'
import {
  DatabaseService,
  type Transaction,
  requireInsertedRow,
} from '@/common/database'
import type { Page, PageWindow } from '@/common/pagination'
import { PHOTO_STATE } from '@/modules/platform/photos'
import { ORDER_BY_SORT, reviewPhotos, reviews } from './reviews.tables'
import {
  REVIEW_STATUS,
  type ReviewSort,
  type ReviewStatus,
} from './reviews.enums'
import type { NewReviewRow, ReviewChanges, ReviewRow } from './reviews.types'

@Injectable()
export class ReviewsRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  findPublishedPage(
    productId: string,
    sort: ReviewSort,
    window: PageWindow,
  ): Promise<Page<ReviewRow>> {
    const isPublished = and(
      eq(reviews.productId, productId),
      eq(reviews.status, REVIEW_STATUS.PUBLISHED),
    )

    return this.selectPage(window, ORDER_BY_SORT[sort], isPublished)
  }

  findPage(
    status: ReviewStatus | null | undefined,
    window: PageWindow,
  ): Promise<Page<ReviewRow>> {
    const order = [desc(reviews.updatedAt), desc(reviews.id)]

    return this.selectPage(window, order, this.toListFilter(status))
  }

  countPending(): Promise<number> {
    const filter = this.toListFilter(REVIEW_STATUS.PENDING)

    return this.databaseService.db.$count(reviews, filter)
  }

  async lockById(
    id: string,
    transaction: Transaction,
  ): Promise<ReviewRow | undefined> {
    const [review] = await transaction
      .select()
      .from(reviews)
      .where(eq(reviews.id, id))
      .for('update')

    return review
  }

  async findByAuthor(
    userId: string,
    productId: string,
  ): Promise<ReviewRow | undefined> {
    const [review] = await this.databaseService.db
      .select()
      .from(reviews)
      .where(and(eq(reviews.userId, userId), eq(reviews.productId, productId)))

    return review
  }

  async insert(
    row: NewReviewRow,
    transaction: Transaction,
  ): Promise<ReviewRow> {
    const rows = await transaction.insert(reviews).values(row).returning()

    return requireInsertedRow(rows, 'review')
  }

  async updateOwn(
    id: string,
    userId: string,
    changes: ReviewChanges,
    transaction: Transaction,
  ): Promise<ReviewRow | undefined> {
    const [review] = await transaction
      .update(reviews)
      .set({
        ...changes,
        status: REVIEW_STATUS.PENDING,
        version: sql`${reviews.version} + 1`,
        updatedAt: sql`now()`,
      })
      .where(and(eq(reviews.id, id), eq(reviews.userId, userId)))
      .returning()

    return review
  }

  async setStatus(
    id: string,
    status: ReviewStatus,
    transaction: Transaction,
  ): Promise<ReviewRow | undefined> {
    const pendingPhotos = transaction
      .select()
      .from(reviewPhotos)
      .where(
        and(
          eq(reviewPhotos.reviewId, reviews.id),
          eq(reviewPhotos.state, PHOTO_STATE.PENDING),
        ),
      )

    const hasNothingUnseen =
      status === REVIEW_STATUS.PUBLISHED ? notExists(pendingPhotos) : undefined

    const [review] = await transaction
      .update(reviews)
      .set({ status })
      .where(and(eq(reviews.id, id), hasNothingUnseen))
      .returning()

    return review
  }

  async lockOwn(
    id: string,
    userId: string,
    transaction: Transaction,
  ): Promise<ReviewRow | undefined> {
    const [review] = await transaction
      .select()
      .from(reviews)
      .where(and(eq(reviews.id, id), eq(reviews.userId, userId)))
      .for('update')

    return review
  }

  async lockIdsByAuthor(
    userId: string,
    transaction: Transaction,
  ): Promise<string[]> {
    const locked = await transaction
      .select({ id: reviews.id })
      .from(reviews)
      .where(eq(reviews.userId, userId))
      .orderBy(reviews.id)
      .for('update')

    return locked.map(({ id }) => id)
  }

  async delete(id: string, transaction: Transaction): Promise<void> {
    await transaction.delete(reviews).where(eq(reviews.id, id))
  }

  private toListFilter(status?: ReviewStatus | null): SQL | undefined {
    if (!status) return

    return eq(reviews.status, status)
  }

  private async selectPage(
    { limit, offset }: PageWindow,
    order: SQL[],
    filter?: SQL,
  ): Promise<Page<ReviewRow>> {
    const [items, total] = await Promise.all([
      this.databaseService.db
        .select()
        .from(reviews)
        .where(filter)
        .orderBy(...order)
        .limit(limit)
        .offset(offset),
      this.databaseService.db.$count(reviews, filter),
    ])

    return { items, total }
  }
}
