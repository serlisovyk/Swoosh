import { describe, expect, test } from '@jest/globals'
import { formatDate, formatPrice } from './format.utils'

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

describe('formatDate', () => {
  test.each([
    ['2023-08-16T12:00:00.000Z', '16 августа 2023'],
    ['2023-08-16T23:59:59.999Z', '16 августа 2023'],
    ['2023-08-17T00:00:00.000Z', '17 августа 2023'],
    ['2023-12-31T23:59:59.999Z', '31 декабря 2023'],
    ['2024-01-01T00:00:00.000Z', '1 января 2024'],
  ])('shows %s as %s', (date, shownDate) => {
    expect(formatDate(date)).toBe(shownDate)
  })
})
