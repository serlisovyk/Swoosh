import { Injectable } from '@nestjs/common'
import { OrderTotalsRepository } from './order-totals.repository'
import type { OrderTotals } from './orders.types'

@Injectable()
export class OrderTotalsService {
  constructor(private readonly orderTotalsRepository: OrderTotalsRepository) {}

  sumSince(since: Date): Promise<OrderTotals> {
    return this.orderTotalsRepository.sumPlacedSince(since)
  }
}
