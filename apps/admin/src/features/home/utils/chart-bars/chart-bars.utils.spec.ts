import { describe, expect, test } from '@jest/globals'
import { toChartBars } from './chart-bars.utils'

describe('toChartBars', () => {
  test('fills the last day, today, with the pattern', () => {
    const points = [
      { date: '2026-12-31', value: 2 },
      { date: '2027-01-01', value: 1 },
    ]

    expect(toChartBars(points, 'stripes')).toEqual([
      { date: '2026-12-31', value: 2 },
      { date: '2027-01-01', value: 1, fill: 'url(#stripes)' },
    ])
  })
})
