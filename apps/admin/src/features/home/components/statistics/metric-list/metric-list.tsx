import type { MetricListProps } from '../../../types'
import { MetricBlock } from './metric-block'
import styles from './metric-list.module.css'

export function MetricList({ views }: MetricListProps) {
  return (
    <div className={styles.metrics}>
      {views.map((view) => (
        <MetricBlock key={view.metric.key} view={view} />
      ))}
    </div>
  )
}
