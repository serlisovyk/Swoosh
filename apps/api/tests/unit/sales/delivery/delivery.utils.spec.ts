import { describe, expect, test } from '@jest/globals'
import { toDeliveryPrice } from '@/modules/sales/delivery/delivery.utils'

describe('toDeliveryPrice', () => {
  test.each([
    ['PICKUP', 100, 0],
    ['COURIER', 100, 1000],
    ['COURIER', 14_999, 1000],
    ['COURIER', 15_000, 0],
    ['COURIER', 50_000, 0],
  ] as const)('of %s for products of %d is %d', (method, itemsPrice, price) => {
    expect(toDeliveryPrice(method, itemsPrice)).toBe(price)
  })
})
