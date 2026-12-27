import { describe, expect, test } from '@jest/globals'
import { formatDate, formatDeliveryPrice, formatPrice } from './format.utils'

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

describe('formatDeliveryPrice', () => {
  test('shows a zero price as free', () => {
    expect(formatDeliveryPrice(0)).toBe('Free')
  })

  test('shows another price as any price', () => {
    expect(formatDeliveryPrice(1250)).toBe('$12.50')
  })
})

describe('formatDate', () => {
  test.each([
    ['2023-08-16T12:00:00.000Z', 'August 16, 2023'],
    ['2023-08-16T23:59:59.999Z', 'August 16, 2023'],
    ['2023-08-17T00:00:00.000Z', 'August 17, 2023'],
    ['2023-12-31T23:59:59.999Z', 'December 31, 2023'],
    ['2024-01-01T00:00:00.000Z', 'January 1, 2024'],
  ])('shows %s as %s', (date, shownDate) => {
    expect(formatDate(date)).toBe(shownDate)
  })
})
