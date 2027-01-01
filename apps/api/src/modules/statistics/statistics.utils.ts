import { addDays, toDayKey, toDayStart } from '@/shared/utils'
import type { StatisticsDay, StatisticsTotals } from './statistics.models'
import type { StatisticsCounts, StatisticsPeriods } from './statistics.types'

export function toPeriods(now: Date, days: number): StatisticsPeriods {
  const since = addDays(toDayStart(now), 1 - days)

  const previous = { since: addDays(since, -days), until: addDays(now, -days) }

  return { current: { since }, previous }
}

export function toStatisticsDays(
  since: Date,
  days: number,
  { orders, individualOrders, contactRequests }: StatisticsCounts,
): StatisticsDay[] {
  const ordersByDay = new Map(orders.map((totals) => [totals.day, totals]))

  const requests = [...individualOrders, ...contactRequests]
  const requestsByDay = Map.groupBy(requests, ({ day }) => day)

  return Array.from({ length: days }, (_, index) => {
    const date = toDayKey(addDays(since, index))
    const placed = ordersByDay.get(date)
    const received = requestsByDay.get(date) ?? []
    const requestCount = received.reduce((sum, { count }) => sum + count, 0)

    return {
      date,
      orderCount: placed?.count ?? 0,
      revenue: placed?.total ?? 0,
      requestCount,
    }
  })
}

export function toTotals(days: StatisticsTotals[]): StatisticsTotals {
  const totals = { orderCount: 0, revenue: 0, requestCount: 0 }

  for (const { orderCount, revenue, requestCount } of days) {
    totals.orderCount += orderCount
    totals.revenue += revenue
    totals.requestCount += requestCount
  }

  return totals
}
