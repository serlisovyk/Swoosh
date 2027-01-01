import { Suspense } from 'react'
import { Heading } from '@swoosh/ui'
import type { MetricBlockProps } from '../../../../types'
import { MetricChart } from './metric-chart'
import styles from './metric-block.module.css'

export function MetricBlock({ view, hasChart }: MetricBlockProps) {
  const { metric, total, comparison, emptyText } = view

  const isChartShown = hasChart && !emptyText

  return (
    <div className={styles.metric}>
      <Heading level={3} className={styles.label}>
        {metric.label}
      </Heading>
      <p className={styles.total}>{total}</p>
      <p className={styles.comparison}>{comparison}</p>
      {emptyText && <p className={styles.empty}>{emptyText}</p>}
      {isChartShown && (
        <Suspense fallback={<div className={styles.placeholder} />}>
          <MetricChart view={view} />
        </Suspense>
      )}
    </div>
  )
}
