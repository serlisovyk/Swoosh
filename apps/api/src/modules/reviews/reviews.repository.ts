import { Injectable } from '@nestjs/common'
import { and, eq, sql } from 'drizzle-orm'
import { DatabaseService } from '@/common/database'
import { reviews } from './reviews.tables'
import { REVIEW_NOT_INSERTED_MESSAGE, REVIEW_STATUS } from './reviews.constants'
import type { NewReviewRow, ReviewChanges, ReviewRow } from './reviews.types'

@Injectable()
export class ReviewsRepository {
  constructor(private readonly databaseService: DatabaseService) {}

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

  async deleteOwn(id: string, userId: string): Promise<boolean> {
    const deleted = await this.databaseService.db
      .delete(reviews)
      .where(and(eq(reviews.id, id), eq(reviews.userId, userId)))
      .returning({ id: reviews.id })

    return deleted.length > 0
  }
}
