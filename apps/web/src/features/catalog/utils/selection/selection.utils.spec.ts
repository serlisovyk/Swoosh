import { describe, expect, test } from '@jest/globals'
import { formatSelection, toggleValue } from './selection.utils'

describe('formatSelection', () => {
  test.each([
    [[], 'Any'],
    [['42'], '42 (EU)'],
    [['42', '43', '44'], '3 selected'],
  ])('writes %j as "%s"', (chosen, text) => {
    expect(formatSelection(chosen, ' (EU)')).toBe(text)
  })
})

describe('toggleValue', () => {
  test('adds a value and takes it away', () => {
    expect(toggleValue(['Black'], 'White')).toEqual(['Black', 'White'])
    expect(toggleValue(['Black', 'White'], 'Black')).toEqual(['White'])
  })
})
