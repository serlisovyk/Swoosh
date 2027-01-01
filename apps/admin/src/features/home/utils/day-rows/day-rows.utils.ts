import { formatPrice } from '@swoosh/shared'
import { COUNT_FORMAT } from '../../constants'
import type { DayRow, StatisticsData } from '../../types'
import { toDayTitle } from '../day-title'

export function toDayRows(days: StatisticsData['days']): DayRow[] {
  const today = days.at(-1)?.date

  const rows = days.map(({ date, orderCount, revenue, requestCount }) => ({
    id: date,
    title: toDayTitle(date, today),
    orderCount: COUNT_FORMAT.format(orderCount),
    revenue: formatPrice(revenue),
    requestCount: COUNT_FORMAT.format(requestCount),
  }))

  return rows.toReversed()
}
