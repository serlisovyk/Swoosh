import { Injectable } from '@nestjs/common'
import { and, asc, eq, inArray, notInArray, sql } from 'drizzle-orm'
import { DatabaseService, type Transaction } from '@/common/database'
import { productPhotos } from './products.tables'
import { PHOTO_STATE } from './products.constants'
import type { NewPhotoRow, PhotoRow, StoredPhotoSize } from './products.types'

@Injectable()
export class ProductPhotosRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  findByProductIds(
    productIds: string[],
    transaction?: Transaction,
  ): Promise<PhotoRow[]> {
    const executor = transaction ?? this.databaseService.db

    return executor
      .select()
      .from(productPhotos)
      .where(inArray(productPhotos.productId, productIds))
      .orderBy(asc(productPhotos.position), asc(productPhotos.id))
  }

  async findById(id: string): Promise<PhotoRow | undefined> {
    const [photo] = await this.databaseService.db
      .select()
      .from(productPhotos)
      .where(eq(productPhotos.id, id))

    return photo
  }

  removeLeftOut(
    productId: string,
    fileIds: string[],
    transaction: Transaction,
  ): Promise<PhotoRow[]> {
    const isLeftOut = and(
      eq(productPhotos.productId, productId),
      notInArray(productPhotos.fileId, fileIds),
    )

    return transaction.delete(productPhotos).where(isLeftOut).returning()
  }

  async save(rows: NewPhotoRow[], transaction: Transaction): Promise<void> {
    await transaction
      .insert(productPhotos)
      .values(rows)
      .onConflictDoUpdate({
        target: productPhotos.fileId,
        set: { alt: sql`excluded.alt`, position: sql`excluded.position` },
      })
  }

  async markReady(id: string, sizes: StoredPhotoSize[]): Promise<boolean> {
    const marked = await this.databaseService.db
      .update(productPhotos)
      .set({ state: PHOTO_STATE.READY, sizes })
      .where(eq(productPhotos.id, id))
      .returning({ id: productPhotos.id })

    return marked.length > 0
  }

  async markFailed(id: string): Promise<void> {
    await this.databaseService.db
      .update(productPhotos)
      .set({ state: PHOTO_STATE.FAILED })
      .where(eq(productPhotos.id, id))
  }
}
