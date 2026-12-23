import { describe, expect, test } from '@jest/globals'
import { toDiscountPercent } from '../products.utils'

describe('toDiscountPercent', () => {
  test.each([
    [750, 1000, 25],
    [899_000, 1_199_000, 25],
    [2, 3, 33],
    [1, 3, 67],
    [999_999, 1_000_000, 1],
    [996, 1000, 1],
    [4, 1000, 99],
    [1000, null, 0],
  ])('of %d with the old price %s is %d', (price, oldPrice, percent) => {
    expect(toDiscountPercent(price, oldPrice)).toBe(percent)
  })
})
