import { Injectable } from '@nestjs/common'
import { ProductsService } from '@/modules/catalog/products'
import { ReviewsService } from '@/modules/catalog/reviews'
import { ContactRequestsService } from '@/modules/forms/contact-requests'
import { IndividualOrdersService } from '@/modules/forms/individual-orders'
import { OrderTotalsService } from '@/modules/sales/orders'
import type { Period } from '@/shared/types'
import type { Attention, Statistics } from './statistics.models'
import { toPeriods, toStatisticsDays, toTotals } from './statistics.utils'
import {
  FAILED_REFUNDS,
  LOW_STOCK_PRODUCTS,
  PROCESSING_ORDERS,
  SOLD_OUT_PRODUCTS,
} from './statistics.constants'
import type { StatisticsCounts } from './statistics.types'

@Injectable()
export class StatisticsService {
  constructor(
    private readonly orderTotalsService: OrderTotalsService,
    private readonly individualOrdersService: IndividualOrdersService,
    private readonly contactRequestsService: ContactRequestsService,
    private readonly reviewsService: ReviewsService,
    private readonly productsService: ProductsService,
  ) {}

  async findStatistics(days: number): Promise<Statistics> {
    const { current, previous } = toPeriods(new Date(), days)

    const [counts, previousCounts] = await Promise.all([
      this.countByDay(current),
      this.countByDay(previous),
    ])

    const currentDays = toStatisticsDays(current.since, days, counts)
    const previousDays = toStatisticsDays(previous.since, days, previousCounts)

    return {
      days: currentDays,
      totals: toTotals(currentDays),
      previousTotals: toTotals(previousDays),
    }
  }

  async findAttention(): Promise<Attention> {
    const [
      processingOrderCount,
      failedRefundCount,
      pendingReviewCount,
      newIndividualOrderCount,
      newContactRequestCount,
      lowStockProductCount,
      soldOutProductCount,
    ] = await Promise.all([
      this.orderTotalsService.count(PROCESSING_ORDERS),
      this.orderTotalsService.count(FAILED_REFUNDS),
      this.reviewsService.countPending(),
      this.individualOrdersService.countNew(),
      this.contactRequestsService.countNew(),
      this.productsService.count(LOW_STOCK_PRODUCTS),
      this.productsService.count(SOLD_OUT_PRODUCTS),
    ])

    return {
      processingOrderCount,
      failedRefundCount,
      pendingReviewCount,
      newIndividualOrderCount,
      newContactRequestCount,
      lowStockProductCount,
      soldOutProductCount,
    }
  }

  private async countByDay(period: Period): Promise<StatisticsCounts> {
    const [orders, individualOrders, contactRequests] = await Promise.all([
      this.orderTotalsService.sumByDay(period),
      this.individualOrdersService.countByDay(period),
      this.contactRequestsService.countByDay(period),
    ])

    return { orders, individualOrders, contactRequests }
  }
}
