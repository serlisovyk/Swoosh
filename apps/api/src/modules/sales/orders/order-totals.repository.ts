import { Injectable } from '@nestjs/common'
import { and, count, gte, sql } from 'drizzle-orm'
import { DatabaseService } from '@/common/database'
import type { Period } from '@/shared/types'
import { isInPeriod, toUtcDay } from '@/shared/utils'
import { orders } from './orders.tables'
import { isKeptOrder, toListFilter, toOrderTotal } from './orders.utils'
import type { OrderDayTotals, OrderFilter, OrderTotals } from './orders.types'

@Injectable()
export class OrderTotalsRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async sumPlacedSince(since: Date): Promise<OrderTotals> {
    const isPlaced = and(gte(orders.createdAt, since), isKeptOrder())

    const [totals] = await this.databaseService.db
      .select(this.toTotalsSelection())
      .from(orders)
      .where(isPlaced)

    return totals ?? { count: 0, total: 0 }
  }

  sumByDay(period: Period): Promise<OrderDayTotals[]> {
    const day = toUtcDay(orders.createdAt)
    const isPlaced = and(isInPeriod(orders.createdAt, period), isKeptOrder())

    return this.databaseService.db
      .select({ day, ...this.toTotalsSelection() })
      .from(orders)
      .where(isPlaced)
      .groupBy(day)
  }

  count(filter: OrderFilter): Promise<number> {
    return this.databaseService.db.$count(orders, toListFilter(filter))
  }

  private toTotalsSelection() {
    return {
      count: count(),
      total: sql`coalesce(sum(${toOrderTotal()}), 0)`.mapWith(Number),
    }
  }
}
