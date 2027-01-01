import { describe, expect, test } from '@jest/globals'
import { toPeriods, toStatisticsDays, toTotals } from '@/modules/statistics'

const COUNTS = {
  orders: [{ day: '2026-03-01', count: 2, total: 500 }],
  individualOrders: [{ day: '2026-03-01', count: 1 }],
  contactRequests: [
    { day: '2026-03-01', count: 3 },
    { day: '2026-03-03', count: 1 },
  ],
}

const FIRST_DAY = {
  date: '2026-02-28',
  orderCount: 0,
  revenue: 0,
  requestCount: 0,
}

const SECOND_DAY = {
  date: '2026-03-01',
  orderCount: 2,
  revenue: 500,
  requestCount: 4,
}

describe('toPeriods', () => {
  test('takes today with the days before it and as many earlier ones', () => {
    const now = new Date('2026-03-01T15:30:00Z')

    expect(toPeriods(now, 7)).toEqual({
      current: { since: new Date('2026-02-23T00:00:00Z') },
      previous: {
        since: new Date('2026-02-16T00:00:00Z'),
        until: new Date('2026-02-22T15:30:00Z'),
      },
    })
  })
})

describe('toStatisticsDays', () => {
  test('lists each day from the first one, with zeros for an empty one', () => {
    const since = new Date('2026-02-28T00:00:00Z')

    expect(toStatisticsDays(since, 2, COUNTS)).toEqual([FIRST_DAY, SECOND_DAY])
  })
})

describe('toTotals', () => {
  test('sums the days', () => {
    expect(toTotals([FIRST_DAY, SECOND_DAY, SECOND_DAY])).toEqual({
      orderCount: 4,
      revenue: 1000,
      requestCount: 8,
    })
  })

  test('is zero without days', () => {
    expect(toTotals([])).toEqual({
      orderCount: 0,
      revenue: 0,
      requestCount: 0,
    })
  })
})
