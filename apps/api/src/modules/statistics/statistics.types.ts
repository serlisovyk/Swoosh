import type { OrderDayTotals } from '@/modules/sales/orders'
import type { DayCount, Period } from '@/shared/types'

export interface StatisticsCounts {
  orders: OrderDayTotals[]
  individualOrders: DayCount[]
  contactRequests: DayCount[]
}

export interface StatisticsPeriods {
  current: Period
  previous: Required<Period>
}
