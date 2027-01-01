import type { MetricPoint } from '../../types'

export function toChartBars(points: MetricPoint[], patternId: string) {
  return points.map((point, index) => {
    const isToday = index === points.length - 1

    if (!isToday) return point

    return { ...point, fill: `url(#${patternId})` }
  })
}
