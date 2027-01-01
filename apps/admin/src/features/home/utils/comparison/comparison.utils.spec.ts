import { describe, expect, test } from '@jest/globals'
import { toComparisonText } from './comparison.utils'

describe('toComparisonText', () => {
  test.each([
    ['growth', 84, 70, 'Previous 30 days: 70 (+20%)'],
    ['a fall', 56, 70, 'Previous 30 days: 70 (−20%)'],
    ['no change', 70, 70, 'Previous 30 days: 70'],
    ['a start from zero', 70, 0, 'Previous 30 days: 0'],
    ['two zeros', 0, 0, 'Previous 30 days: 0'],
    ['a fall to zero', 0, 70, 'Previous 30 days: 70 (−100%)'],
    ['a tiny growth', 1001, 1000, 'Previous 30 days: 1000 (less than 1%)'],
    ['a tiny fall', 999, 1000, 'Previous 30 days: 1000 (less than 1%)'],
  ])('tells of %s', (_, total, previous, text) => {
    expect(toComparisonText(total, previous, 30, String)).toBe(text)
  })
})
