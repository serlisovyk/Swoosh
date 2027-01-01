import { Heading } from '@swoosh/ui'
import type { MetricBlockProps } from '../../../../types'
import styles from './metric-block.module.css'

export function MetricBlock({ view }: MetricBlockProps) {
  const { metric, total, comparison, emptyText } = view

  return (
    <div className={styles.metric}>
      <Heading level={3} className={styles.label}>
        {metric.label}
      </Heading>
      <p className={styles.total}>{total}</p>
      <p className={styles.comparison}>{comparison}</p>
      {emptyText && <p className={styles.empty}>{emptyText}</p>}
    </div>
  )
}
