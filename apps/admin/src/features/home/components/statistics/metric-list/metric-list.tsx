import { TODAY_BAR_NOTE } from '../../../constants'
import type { MetricListProps } from '../../../types'
import { MetricBlock } from './metric-block'
import styles from './metric-list.module.css'

export function MetricList({ views, hasCharts = false }: MetricListProps) {
  const hasTodayBar = hasCharts && views.some((view) => !view.emptyText)

  return (
    <>
      <div className={styles.metrics}>
        {views.map((view) => (
          <MetricBlock key={view.metric.key} view={view} hasChart={hasCharts} />
        ))}
      </div>
      {hasTodayBar && <p className={styles.note}>{TODAY_BAR_NOTE}</p>}
    </>
  )
}
