import { describe, expect, test } from '@jest/globals'
import { formatDateTime } from './format-date-time.utils'

describe('formatDateTime', () => {
  test('shows the date and the time of the clock of the browser', () => {
    const date = new Date('2026-12-27T10:42:00').toISOString()

    expect(formatDateTime(date)).toMatch(/^Dec 27, 2026, 10:42\sAM$/)
  })
})
