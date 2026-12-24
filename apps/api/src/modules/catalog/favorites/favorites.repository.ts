import { Injectable } from '@nestjs/common'
import { and, desc, eq, sql } from 'drizzle-orm'
import { FAVORITES_MAX } from '@swoosh/shared'
import { DatabaseService } from '@/common/database'
import { favorites } from './favorites.tables'

@Injectable()
export class FavoritesRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async insert(userId: string, productIds: string[]): Promise<void> {
    const orderedIds = productIds.toSorted((left, right) =>
      left.localeCompare(right),
    )

    const rows = orderedIds.map((productId) => ({ userId, productId }))

    await this.databaseService.db
      .insert(favorites)
      .values(rows)
      .onConflictDoUpdate({
        target: [favorites.userId, favorites.productId],
        set: { createdAt: sql`now()` },
      })
  }

  async delete(userId: string, productId: string): Promise<void> {
    await this.databaseService.db
      .delete(favorites)
      .where(
        and(eq(favorites.userId, userId), eq(favorites.productId, productId)),
      )
  }

  async findProductIds(userId: string): Promise<string[]> {
    const rows = await this.databaseService.db
      .select({ productId: favorites.productId })
      .from(favorites)
      .where(eq(favorites.userId, userId))
      .orderBy(desc(favorites.createdAt), desc(favorites.productId))
      .limit(FAVORITES_MAX)

    return rows.map(({ productId }) => productId)
  }
}
