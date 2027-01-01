import { useRef } from 'react'
import { LoadFailure, Spinner } from '@swoosh/ui'
import { LinkTabs } from '@/shared/list'
import { useStatistics } from '../../hooks'
import {
  CHARTS_FAILURE_MESSAGE,
  DAYS_NOTE,
  PERIOD_LABEL,
  STATISTICS_HEADING_ID,
  STATISTICS_TITLE,
} from '../../constants'
import { SectionHeading } from '../section-heading'
import { ChartBoundary } from './chart-boundary'
import { DayTable } from './day-table'
import { MetricList } from './metric-list'
import styles from './statistics.module.css'

export function Statistics() {
  const sectionRef = useRef<HTMLElement>(null)

  const { tabs, views, days, isFirstLoad, isReloading, errorMessage, retry } =
    useStatistics()

  async function handleRetry() {
    sectionRef.current?.focus()
    await retry()
  }

  return (
    <section
      ref={sectionRef}
      aria-labelledby={STATISTICS_HEADING_ID}
      aria-busy={isReloading || undefined}
      tabIndex={-1}
      className={styles.statistics}
    >
      <SectionHeading id={STATISTICS_HEADING_ID}>
        {STATISTICS_TITLE}
      </SectionHeading>
      <LinkTabs aria-label={PERIOD_LABEL} tabs={tabs} shouldKeepScroll />
      {errorMessage && (
        <LoadFailure message={errorMessage} onRetry={handleRetry} />
      )}
      {isFirstLoad && <Spinner />}
      <div aria-live="polite" className={styles.announcement}>
        {isReloading && 'Loading'}
      </div>
      {views && (
        <ChartBoundary
          fallback={
            <>
              <LoadFailure message={CHARTS_FAILURE_MESSAGE} />
              <MetricList views={views} />
            </>
          }
        >
          <MetricList views={views} hasCharts />
        </ChartBoundary>
      )}
      {days && (
        <>
          <p className={styles.note}>{DAYS_NOTE}</p>
          <DayTable days={days} />
        </>
      )}
    </section>
  )
}
