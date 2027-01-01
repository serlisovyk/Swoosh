import { describe, expect, test } from '@jest/globals'
import { toDayLabel, toDayTitle } from './day-title.utils'

describe('toDayLabel', () => {
  test.each([
    ['2027-01-01', 'Jan 1'],
    ['2026-12-31', 'Dec 31'],
  ])('shows %s as the day %s of UTC', (date, label) => {
    expect(toDayLabel(date)).toBe(label)
  })
})

describe('toDayTitle', () => {
  test('says of the last day that it is not over', () => {
    expect(toDayTitle('2027-01-01', '2027-01-01')).toBe(
      'Jan 1 · Today, not over yet',
    )
  })

  test('names another day by its date', () => {
    expect(toDayTitle('2026-12-31', '2027-01-01')).toBe('Dec 31')
  })
})
