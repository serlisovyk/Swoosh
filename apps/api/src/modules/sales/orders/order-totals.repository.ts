import { Injectable } from '@nestjs/common'
import { and, count, gte, sql } from 'drizzle-orm'
import { DatabaseService } from '@/common/database'
import { orders } from './orders.tables'
import { isKeptOrder, toOrderTotal } from './orders.utils'
import type { OrderTotals } from './orders.types'

@Injectable()
export class OrderTotalsRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async sumPlacedSince(since: Date): Promise<OrderTotals> {
    const isPlaced = and(gte(orders.createdAt, since), isKeptOrder())

    const [totals] = await this.databaseService.db
      .select({
        count: count(),
        total: sql`coalesce(sum(${toOrderTotal()}), 0)`.mapWith(Number),
      })
      .from(orders)
      .where(isPlaced)

    return totals ?? { count: 0, total: 0 }
  }
}
