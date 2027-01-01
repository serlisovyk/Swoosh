import { formatPrice } from '@swoosh/shared'
import type { TableColumn } from '@swoosh/ui'
import type { DayRow, Metric, PeriodOption } from '../types'

export const STATISTICS_TITLE = 'How the shop is doing'

export const PERIOD_LABEL = 'Period'

export const TODAY_NOTE = 'Today, not over yet'

export const DAYS_NOTE = 'Days are in UTC.'

export const TODAY_BAR_NOTE = 'The striped bar is today, which is not over yet.'

export const TABLE_SUMMARY = 'Show the numbers as a table'

export const TABLE_LABEL = 'Numbers by day'

export const STATISTICS_HEADING_ID = 'statistics-heading'

export const COUNT_FORMAT = new Intl.NumberFormat('en-US')

export const DAY_FORMAT = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
})

export const DEFAULT_PERIOD: PeriodOption = {
  value: '',
  label: '30 days',
  days: 30,
}

export const PERIOD_OPTIONS: PeriodOption[] = [
  { value: '7', label: '7 days', days: 7 },
  DEFAULT_PERIOD,
  { value: '90', label: '90 days', days: 90 },
]

export const METRICS: Metric[] = [
  {
    key: 'revenue',
    label: 'Revenue',
    noun: 'revenue',
    format: formatPrice,
  },
  {
    key: 'orderCount',
    label: 'Orders',
    noun: 'orders',
    format: (value) => COUNT_FORMAT.format(value),
  },
  {
    key: 'requestCount',
    label: 'Requests',
    noun: 'requests',
    format: (value) => COUNT_FORMAT.format(value),
  },
]

export const DAY_COLUMNS: TableColumn<DayRow>[] = [
  { id: 'day', header: 'Day', renderCell: ({ title }) => title },
  {
    id: 'orders',
    header: 'Orders',
    renderCell: ({ orderCount }) => orderCount,
    isAlignedRight: true,
  },
  {
    id: 'revenue',
    header: 'Revenue',
    renderCell: ({ revenue }) => revenue,
    isAlignedRight: true,
  },
  {
    id: 'requests',
    header: 'Requests',
    renderCell: ({ requestCount }) => requestCount,
    isAlignedRight: true,
  },
]
