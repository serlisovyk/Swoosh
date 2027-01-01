import { Injectable } from '@nestjs/common'
import { ContactRequestsService } from '@/modules/forms/contact-requests'
import { IndividualOrdersService } from '@/modules/forms/individual-orders'
import { OrderTotalsService } from '@/modules/sales/orders'
import type { Period } from '@/shared/types'
import type { Statistics } from './statistics.models'
import { toPeriods, toStatisticsDays, toTotals } from './statistics.utils'
import type { StatisticsCounts } from './statistics.types'

@Injectable()
export class StatisticsService {
  constructor(
    private readonly orderTotalsService: OrderTotalsService,
    private readonly individualOrdersService: IndividualOrdersService,
    private readonly contactRequestsService: ContactRequestsService,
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

  private async countByDay(period: Period): Promise<StatisticsCounts> {
    const [orders, individualOrders, contactRequests] = await Promise.all([
      this.orderTotalsService.sumByDay(period),
      this.individualOrdersService.countByDay(period),
      this.contactRequestsService.countByDay(period),
    ])

    return { orders, individualOrders, contactRequests }
  }
}
