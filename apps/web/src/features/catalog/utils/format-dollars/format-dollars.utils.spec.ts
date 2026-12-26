import { describe, expect, test } from '@jest/globals'
import { formatDollars } from './format-dollars.utils'

describe('formatDollars', () => {
  test.each([
    [0, '$0'],
    [50, '$50'],
    [1500, '$1,500'],
  ])('writes %i as "%s"', (dollars, text) => {
    expect(formatDollars(dollars)).toBe(text)
  })
})
