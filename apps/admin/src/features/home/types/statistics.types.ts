import type { PropsWithChildren, ReactNode } from 'react'
import type {
  StatisticsQuery,
  StatisticsSumsFragment,
} from '@/shared/graphql/generated'
import type { FilterOption } from '@/shared/list'

export type StatisticsData = StatisticsQuery['statistics']

export type MetricKey = keyof Omit<StatisticsSumsFragment, '__typename'>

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
  hasCharts?: boolean
}

export interface MetricBlockProps {
  view: MetricView
  hasChart: boolean
}

export interface DayTableProps {
  days: StatisticsData['days']
}

export interface MetricChartProps {
  view: MetricView
}

export interface TodayPatternProps {
  id: string
}

export interface ChartBoundaryProps extends PropsWithChildren {
  fallback: ReactNode
}

export interface ChartBoundaryState {
  hasFailed: boolean
}
