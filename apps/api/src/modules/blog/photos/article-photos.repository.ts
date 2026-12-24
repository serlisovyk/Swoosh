import { Injectable } from '@nestjs/common'
import { and, asc, eq, inArray, notInArray, sql } from 'drizzle-orm'
import { DatabaseService, type Transaction } from '@/common/database'
import { PHOTO_STATE, type StoredPhotoSize } from '@/modules/platform/photos'
import { articlePhotos } from '../blog.tables'
import type { ArticlePhotoRow, NewArticlePhotoRow } from '../blog.types'

@Injectable()
export class ArticlePhotosRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  findByArticleId(
    articleId: string,
    transaction?: Transaction,
  ): Promise<ArticlePhotoRow[]> {
    const executor = transaction ?? this.databaseService.db

    return executor
      .select()
      .from(articlePhotos)
      .where(eq(articlePhotos.articleId, articleId))
      .orderBy(asc(articlePhotos.position), asc(articlePhotos.id))
  }

  findCovers(articleIds: string[]): Promise<ArticlePhotoRow[]> {
    const isCoverOfOne = and(
      inArray(articlePhotos.articleId, articleIds),
      articlePhotos.isCover,
    )

    return this.databaseService.db
      .select()
      .from(articlePhotos)
      .where(isCoverOfOne)
  }

  async findById(id: string): Promise<ArticlePhotoRow | undefined> {
    const [photo] = await this.databaseService.db
      .select()
      .from(articlePhotos)
      .where(eq(articlePhotos.id, id))

    return photo
  }

  async removeLeftOut(
    articleId: string,
    fileIds: string[],
    transaction: Transaction,
  ): Promise<void> {
    const isLeftOut = and(
      eq(articlePhotos.articleId, articleId),
      notInArray(articlePhotos.fileId, fileIds),
    )

    await transaction.delete(articlePhotos).where(isLeftOut)
  }

  async save(
    rows: NewArticlePhotoRow[],
    transaction: Transaction,
  ): Promise<void> {
    await transaction
      .insert(articlePhotos)
      .values(rows)
      .onConflictDoUpdate({
        target: articlePhotos.fileId,
        set: {
          isCover: sql`excluded.is_cover`,
          alt: sql`excluded.alt`,
          position: sql`excluded.position`,
        },
      })
  }

  async markReady(id: string, sizes: StoredPhotoSize[]): Promise<boolean> {
    const marked = await this.databaseService.db
      .update(articlePhotos)
      .set({ state: PHOTO_STATE.READY, sizes })
      .where(eq(articlePhotos.id, id))
      .returning({ id: articlePhotos.id })

    return marked.length > 0
  }

  async markFailed(id: string): Promise<void> {
    await this.databaseService.db
      .update(articlePhotos)
      .set({ state: PHOTO_STATE.FAILED })
      .where(eq(articlePhotos.id, id))
  }
}
