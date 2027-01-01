export const STATISTICS = `query ($days: Int!) {
  statistics(days: $days) {
    days { date orderCount revenue requestCount }
    totals { orderCount revenue requestCount }
    previousTotals { orderCount revenue requestCount }
  }
}`

export const NO_TOTALS = { orderCount: 0, revenue: 0, requestCount: 0 }
