import { Injectable } from '@nestjs/common'
import { and, desc, eq, sql, type SQL } from 'drizzle-orm'
import { DatabaseService, type Transaction } from '@/common/database'
import type { Page, PageWindow } from '@/common/pagination'
import { ORDER_BY_SORT, reviews } from './reviews.tables'
import { REVIEW_NOT_INSERTED_MESSAGE, REVIEW_STATUS } from './reviews.constants'
import type {
  NewReviewRow,
  ReviewChanges,
  ReviewRow,
  ReviewSort,
  ReviewStatus,
} from './reviews.types'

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
    const filter = status ? eq(reviews.status, status) : undefined

    return this.selectPage(window, order, filter)
  }

  async exists(id: string): Promise<boolean> {
    const count = await this.databaseService.db.$count(
      reviews,
      eq(reviews.id, id),
    )

    return count > 0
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
    const [review] = await transaction.insert(reviews).values(row).returning()

    if (!review) throw new Error(REVIEW_NOT_INSERTED_MESSAGE)

    return review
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
        updatedAt: new Date(),
      })
      .where(and(eq(reviews.id, id), eq(reviews.userId, userId)))
      .returning()

    return review
  }

  async setStatus(
    id: string,
    version: number,
    status: ReviewStatus,
  ): Promise<ReviewRow | undefined> {
    const [review] = await this.databaseService.db
      .update(reviews)
      .set({ status })
      .where(and(eq(reviews.id, id), eq(reviews.version, version)))
      .returning()

    return review
  }

  async lockOwn(
    id: string,
    userId: string,
    transaction: Transaction,
  ): Promise<boolean> {
    const locked = await transaction
      .select({ id: reviews.id })
      .from(reviews)
      .where(and(eq(reviews.id, id), eq(reviews.userId, userId)))
      .for('update')

    return locked.length > 0
  }

  async delete(id: string, transaction: Transaction): Promise<void> {
    await transaction.delete(reviews).where(eq(reviews.id, id))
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
