import { describe, expect, test } from '@jest/globals'
import { clamp } from '.'

describe('clamp', () => {
  test.each([
    [0, 1, 5, 1],
    [3, 1, 5, 3],
    [9, 1, 5, 5],
    [9, 1, undefined, 9],
  ])('keeps %p between %p and %p', (value, min, max, expected) => {
    expect(clamp(value, min, max)).toBe(expected)
  })
})
