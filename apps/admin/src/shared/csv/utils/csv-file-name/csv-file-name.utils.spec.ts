import { describe, expect, test } from '@jest/globals'
import { toCsvFileName } from './csv-file-name.utils'

describe('toCsvFileName', () => {
  test('names what is inside and the day of the browser', () => {
    const lateInTheEvening = new Date(2026, 11, 31, 23, 59)

    expect(toCsvFileName('orders', lateInTheEvening)).toBe(
      'orders-2026-12-31.csv',
    )
  })

  test('writes the month and the day with two digits', () => {
    const justAfterMidnight = new Date(2027, 0, 5, 0, 1)

    expect(toCsvFileName('products', justAfterMidnight)).toBe(
      'products-2027-01-05.csv',
    )
  })
})
