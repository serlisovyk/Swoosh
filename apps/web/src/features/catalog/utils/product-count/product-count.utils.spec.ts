import { describe, expect, test } from '@jest/globals'
import { formatProductCount } from './product-count.utils'

describe('formatProductCount', () => {
  test.each([
    [0, '0 products'],
    [1, '1 product'],
    [2, '2 products'],
    [137, '137 products'],
  ])('writes %i as "%s"', (total, text) => {
    expect(formatProductCount(total)).toBe(text)
  })
})
