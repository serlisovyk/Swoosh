import { Injectable } from '@nestjs/common'
import { and, desc, eq, sql } from 'drizzle-orm'
import { DatabaseService } from '@/common/database'
import type { Page, PageWindow } from '@/common/pagination'
import { reviews } from './reviews.tables'
import { REVIEW_NOT_INSERTED_MESSAGE, REVIEW_STATUS } from './reviews.constants'
import type {
  NewReviewRow,
  ReviewChanges,
  ReviewRow,
  ReviewStatus,
} from './reviews.types'

@Injectable()
export class ReviewsRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async findPage(
    status: ReviewStatus | null | undefined,
    { limit, offset }: PageWindow,
  ): Promise<Page<ReviewRow>> {
    const filter = status ? eq(reviews.status, status) : undefined

    const [items, total] = await Promise.all([
      this.databaseService.db
        .select()
        .from(reviews)
        .where(filter)
        .orderBy(desc(reviews.updatedAt), desc(reviews.id))
        .limit(limit)
        .offset(offset),
      this.databaseService.db.$count(reviews, filter),
    ])

    return { items, total }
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

  async insert(row: NewReviewRow): Promise<ReviewRow> {
    const [review] = await this.databaseService.db
      .insert(reviews)
      .values(row)
      .returning()

    if (!review) throw new Error(REVIEW_NOT_INSERTED_MESSAGE)

    return review
  }

  async updateOwn(
    id: string,
    userId: string,
    changes: ReviewChanges,
  ): Promise<ReviewRow | undefined> {
    const [review] = await this.databaseService.db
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

  async deleteOwn(id: string, userId: string): Promise<boolean> {
    const deleted = await this.databaseService.db
      .delete(reviews)
      .where(and(eq(reviews.id, id), eq(reviews.userId, userId)))
      .returning({ id: reviews.id })

    return deleted.length > 0
  }
}
