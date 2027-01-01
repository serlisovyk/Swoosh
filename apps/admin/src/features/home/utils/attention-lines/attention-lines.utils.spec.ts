import { describe, expect, test } from '@jest/globals'
import { toCountedLines } from './attention-lines.utils'

const COUNTS = {
  processingOrderCount: 3,
  failedRefundCount: 0,
  pendingReviewCount: 0,
  newIndividualOrderCount: 0,
  newContactRequestCount: 0,
  soldOutProductCount: 2,
  lowStockProductCount: 0,
}

describe('toCountedLines', () => {
  test('keeps the lines that count something', () => {
    const lines = toCountedLines(COUNTS, true)

    expect(lines.map(({ count, label }) => `${count} ${label}`)).toEqual([
      '3 Orders to send',
      '2 Products sold out',
    ])
  })

  test('leaves out the lines about products when they are closed', () => {
    const lines = toCountedLines(COUNTS, false)

    expect(lines.map(({ label }) => label)).toEqual(['Orders to send'])
  })
})
