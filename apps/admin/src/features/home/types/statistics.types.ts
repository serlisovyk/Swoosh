import type { StatisticsQuery } from '@/shared/graphql/generated'
import type { FilterOption } from '@/shared/list'

export type StatisticsData = StatisticsQuery['statistics']

export type MetricKey = 'revenue' | 'orderCount' | 'requestCount'

export interface PeriodOption extends FilterOption {
  days: number
}

export interface Metric {
  key: MetricKey
  label: string
  noun: string
  format: (value: number) => string
}

export interface MetricPoint {
  date: string
  value: number
}

export interface MetricView {
  metric: Metric
  total: string
  comparison: string
  emptyText: string | undefined
  points: MetricPoint[]
}

export interface DayRow {
  id: string
  title: string
  orderCount: string
  revenue: string
  requestCount: string
}

export interface MetricListProps {
  views: MetricView[]
}

export interface MetricBlockProps {
  view: MetricView
}

export interface DayTableProps {
  days: StatisticsData['days']
}
