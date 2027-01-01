import { Injectable } from '@nestjs/common'
import type { Period } from '@/shared/types'
import { OrderTotalsRepository } from './order-totals.repository'
import type { OrderDayTotals, OrderFilter, OrderTotals } from './orders.types'

@Injectable()
export class OrderTotalsService {
  constructor(private readonly orderTotalsRepository: OrderTotalsRepository) {}

  sumSince(since: Date): Promise<OrderTotals> {
    return this.orderTotalsRepository.sumPlacedSince(since)
  }

  sumByDay(period: Period): Promise<OrderDayTotals[]> {
    return this.orderTotalsRepository.sumByDay(period)
  }

  count(filter: OrderFilter): Promise<number> {
    return this.orderTotalsRepository.count(filter)
  }
}
