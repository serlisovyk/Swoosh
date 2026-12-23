import { describe, expect, test } from '@jest/globals'
import { formatPrice } from './format.utils'

describe('formatPrice', () => {
  test.each([
    [0, '$0'],
    [5, '$0.05'],
    [12900, '$129'],
    [12950, '$129.50'],
    [12999, '$129.99'],
    [129900, '$1,299'],
    [100000000, '$1,000,000'],
  ])('shows %i cents as %s', (cents, price) => {
    expect(formatPrice(cents)).toBe(price)
  })
})
