import { Injectable } from '@nestjs/common'
import { and, avg, count, eq, inArray } from 'drizzle-orm'
import { DatabaseService } from '@/common/database'
import { REVIEW_STATUS } from '@/modules/catalog/reviews/reviews.constants'
import { reviews } from '@/modules/catalog/reviews/reviews.tables'
import type { RatingCountOfProduct } from './products.types'

@Injectable()
export class ProductRatingsRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  findCounts(productIds: string[]): Promise<RatingCountOfProduct[]> {
    return this.databaseService.db
      .select({
        productId: reviews.productId,
        rating: reviews.rating,
        count: count(),
      })
      .from(reviews)
      .where(
        and(
          inArray(reviews.productId, productIds),
          eq(reviews.status, REVIEW_STATUS.PUBLISHED),
        ),
      )
      .groupBy(reviews.productId, reviews.rating)
  }

  toTotals() {
    return this.databaseService.db
      .select({
        productId: reviews.productId,
        average: avg(reviews.rating).as('average'),
        total: count().as('total'),
      })
      .from(reviews)
      .where(eq(reviews.status, REVIEW_STATUS.PUBLISHED))
      .groupBy(reviews.productId)
      .as('rating_totals')
  }
}
