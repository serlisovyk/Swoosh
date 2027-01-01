import { METRICS } from '../../constants'
import type { MetricView, StatisticsData } from '../../types'
import { toComparisonText } from '../comparison'

export function toMetricViews({
  days,
  totals,
  previousTotals,
}: StatisticsData): MetricView[] {
  const dayCount = days.length

  return METRICS.map((metric) => {
    const { key, noun, format } = metric

    const total = totals[key]
    const emptyText = `No ${noun} in these ${dayCount} days`

    return {
      metric,
      total: format(total),
      comparison: toComparisonText(
        total,
        previousTotals[key],
        dayCount,
        format,
      ),
      emptyText: total === 0 ? emptyText : undefined,
      points: days.map((day) => ({ date: day.date, value: day[key] })),
    }
  })
}
