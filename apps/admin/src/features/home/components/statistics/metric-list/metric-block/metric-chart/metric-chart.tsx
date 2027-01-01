import { useId } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { toChartBars, toDayLabel, toDayTitle } from '../../../../../utils'
import {
  CHART_CURSOR,
  CHART_HEIGHT,
  CHART_INITIAL_SIZE,
  CHART_MARGIN,
  CHART_TICK,
  CHART_TICK_GAP,
  CHART_TOOLTIP_BOX_STYLE,
  CHART_TOOLTIP_TEXT_STYLE,
} from '../../../../../constants'
import type { MetricChartProps } from '../../../../../types'
import { TodayPattern } from './today-pattern'
import styles from './metric-chart.module.css'

export function MetricChart({ view }: MetricChartProps) {
  const patternId = useId()

  const { metric, points } = view
  const { label, format } = metric

  const today = points.at(-1)?.date

  return (
    <div className={styles.frame}>
      <ResponsiveContainer
        width="100%"
        height={CHART_HEIGHT}
        initialDimension={CHART_INITIAL_SIZE}
        className={styles.chart}
      >
        <BarChart
          data={toChartBars(points, patternId)}
          margin={CHART_MARGIN}
          title={`${label} by day`}
        >
          <TodayPattern id={patternId} />
          <CartesianGrid vertical={false} stroke="var(--color-light-grey)" />
          <XAxis
            dataKey="date"
            tickFormatter={toDayLabel}
            minTickGap={CHART_TICK_GAP}
            stroke="var(--color-grey)"
            tick={CHART_TICK}
            tickLine={false}
          />
          <YAxis
            allowDecimals={false}
            width="auto"
            tickFormatter={format}
            tick={CHART_TICK}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            separator=": "
            cursor={CHART_CURSOR}
            contentStyle={CHART_TOOLTIP_BOX_STYLE}
            labelStyle={CHART_TOOLTIP_TEXT_STYLE}
            itemStyle={CHART_TOOLTIP_TEXT_STYLE}
            formatter={(value) => format(Number(value))}
            labelFormatter={(date) =>
              typeof date === 'string' && toDayTitle(date, today)
            }
          />
          <Bar dataKey="value" name={label} fill="var(--color-blue)" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
