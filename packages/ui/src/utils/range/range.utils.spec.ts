import { describe, expect, test } from '@jest/globals'
import {
  areSameRanges,
  fitRange,
  getRangePosition,
  setRangeSide,
} from './range.utils'

describe('fitRange', () => {
  test.each([
    [
      { from: 20, to: 80 },
      { from: 20, to: 80 },
    ],
    [
      { from: 0, to: 500 },
      { from: 10, to: 100 },
    ],
    [
      { from: 90, to: 30 },
      { from: 30, to: 30 },
    ],
    [
      { from: 200, to: 300 },
      { from: 100, to: 100 },
    ],
  ])('turns %p into %p between 10 and 100', (range, expected) => {
    expect(fitRange(range, 10, 100)).toEqual(expected)
  })
})

describe('setRangeSide', () => {
  test.each([
    ['from', 30, { from: 30, to: 80 }],
    ['from', 95, { from: 80, to: 80 }],
    ['to', 60, { from: 20, to: 60 }],
    ['to', 5, { from: 20, to: 20 }],
  ] as const)('moves %p to %p, not past the other', (side, to, expected) => {
    expect(setRangeSide({ from: 20, to: 80 }, side, to)).toEqual(expected)
  })
})

describe('getRangePosition', () => {
  test.each([
    [50, 0, 200, 25],
    [10, 10, 110, 0],
    [110, 10, 110, 100],
    [7, 7, 7, 0],
  ])('puts %p between %p and %p at %p percent', (value, min, max, percent) => {
    expect(getRangePosition(value, min, max)).toBe(percent)
  })
})

describe('areSameRanges', () => {
  test.each([
    [{ from: 1, to: 2 }, { from: 1, to: 2 }, true],
    [{ from: 1, to: 2 }, { from: 1, to: 3 }, false],
    [{ from: 1, to: 2 }, undefined, false],
    [undefined, undefined, true],
  ])('compares %p with %p', (first, second, expected) => {
    expect(areSameRanges(first, second)).toBe(expected)
  })
})
