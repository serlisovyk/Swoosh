import type { StatisticsAnswerParts } from '../types'

export function createAttentionAnswer(counts: Record<string, number> = {}) {
  const attention = {
    __typename: 'Attention',
    processingOrderCount: 0,
    failedRefundCount: 0,
    pendingReviewCount: 0,
    newIndividualOrderCount: 0,
    newContactRequestCount: 0,
    soldOutProductCount: 0,
    lowStockProductCount: 0,
    ...counts,
  }

  return { data: { attention } }
}

export function createStatisticsAnswer({
  days = 30,
  today = {},
  totals = {},
  previousTotals = {},
}: StatisticsAnswerParts = {}) {
  const empty = { orderCount: 0, revenue: 0, requestCount: 0 }
  const dayList = Array.from({ length: days }, (_, index) => {
    const date = new Date(Date.UTC(2027, 0, 2 + index - days))
    const counts = index === days - 1 ? { ...empty, ...today } : empty

    return {
      __typename: 'StatisticsDay',
      date: date.toISOString().slice(0, 10),
      ...counts,
    }
  })

  const statistics = {
    __typename: 'Statistics',
    days: dayList,
    totals: { __typename: 'StatisticsTotals', ...empty, ...totals },
    previousTotals: {
      __typename: 'StatisticsTotals',
      ...empty,
      ...previousTotals,
    },
  }

  return { data: { statistics } }
}
