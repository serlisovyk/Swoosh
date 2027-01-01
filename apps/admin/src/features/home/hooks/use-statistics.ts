import { useListAddress } from '@/shared/list'
import { useStatisticsQuery } from '../queries'
import { readPeriod, toMetricViews, toPeriodTabs } from '../utils'

export function useStatistics() {
  const { searchParams, getHref } = useListAddress()

  const period = readPeriod(searchParams)

  const { statistics, isLoading, errorMessage, retry } = useStatisticsQuery(
    period.days,
  )

  const tabs = toPeriodTabs(period, getHref)
  const views = statistics && toMetricViews(statistics)

  const isFirstLoad = isLoading && statistics === undefined
  const isReloading = isLoading && statistics !== undefined

  return {
    tabs,
    views,
    days: statistics?.days,
    isFirstLoad,
    isReloading,
    errorMessage,
    retry,
  }
}
