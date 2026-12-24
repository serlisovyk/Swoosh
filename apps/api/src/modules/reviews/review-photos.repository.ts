import { Injectable } from '@nestjs/common'
import {
  and,
  asc,
  eq,
  getTableColumns,
  inArray,
  notInArray,
  sql,
} from 'drizzle-orm'
import { DatabaseService, type Transaction } from '@/common/database'
import { PHOTO_STATE, type StoredPhotoSize } from '@/modules/photos'
import { reviewPhotos, reviews } from './reviews.tables'
import { REVIEW_STATUS } from './reviews.constants'
import type { NewReviewPhotoRow, ReviewPhotoRow } from './reviews.types'

@Injectable()
export class ReviewPhotosRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  findByReviewIds(
    reviewIds: string[],
    transaction?: Transaction,
  ): Promise<ReviewPhotoRow[]> {
    const executor = transaction ?? this.databaseService.db

    return executor
      .select()
      .from(reviewPhotos)
      .where(inArray(reviewPhotos.reviewId, reviewIds))
      .orderBy(asc(reviewPhotos.position), asc(reviewPhotos.id))
  }

  findPublished(reviewIds: string[]): Promise<ReviewPhotoRow[]> {
    const isShown = and(
      inArray(reviewPhotos.reviewId, reviewIds),
      eq(reviewPhotos.state, PHOTO_STATE.READY),
      eq(reviews.status, REVIEW_STATUS.PUBLISHED),
    )

    return this.databaseService.db
      .select(getTableColumns(reviewPhotos))
      .from(reviewPhotos)
      .innerJoin(reviews, eq(reviews.id, reviewPhotos.reviewId))
      .where(isShown)
      .orderBy(asc(reviewPhotos.position), asc(reviewPhotos.id))
  }

  async findById(id: string): Promise<ReviewPhotoRow | undefined> {
    const [photo] = await this.databaseService.db
      .select()
      .from(reviewPhotos)
      .where(eq(reviewPhotos.id, id))

    return photo
  }

  async removeLeftOut(
    reviewId: string,
    fileIds: string[],
    transaction: Transaction,
  ): Promise<void> {
    const isLeftOut = and(
      eq(reviewPhotos.reviewId, reviewId),
      notInArray(reviewPhotos.fileId, fileIds),
    )

    await transaction.delete(reviewPhotos).where(isLeftOut)
  }

  async save(
    rows: NewReviewPhotoRow[],
    transaction: Transaction,
  ): Promise<void> {
    await transaction
      .insert(reviewPhotos)
      .values(rows)
      .onConflictDoUpdate({
        target: reviewPhotos.fileId,
        set: { position: sql`excluded.position` },
      })
  }

  async markReady(id: string, sizes: StoredPhotoSize[]): Promise<boolean> {
    const marked = await this.databaseService.db
      .update(reviewPhotos)
      .set({ state: PHOTO_STATE.READY, sizes })
      .where(eq(reviewPhotos.id, id))
      .returning({ id: reviewPhotos.id })

    return marked.length > 0
  }

  async markFailed(id: string): Promise<void> {
    await this.databaseService.db
      .update(reviewPhotos)
      .set({ state: PHOTO_STATE.FAILED })
      .where(eq(reviewPhotos.id, id))
  }
}
