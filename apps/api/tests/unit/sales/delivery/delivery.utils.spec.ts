import { describe, expect, test } from '@jest/globals'
import { toDeliveryPrice } from '@/modules/sales/delivery'

describe('toDeliveryPrice', () => {
  const prices = { courierPrice: 700, freeCourierFrom: 9000 }

  test.each([
    ['PICKUP', 100, 0],
    ['COURIER', 100, 700],
    ['COURIER', 8999, 700],
    ['COURIER', 9000, 0],
    ['COURIER', 50_000, 0],
  ] as const)('of %s for products of %d is %d', (method, itemsPrice, price) => {
    expect(toDeliveryPrice(method, itemsPrice, prices)).toBe(price)
  })

  test('of a courier is nothing when it is free from zero', () => {
    const freePrices = { courierPrice: 700, freeCourierFrom: 0 }

    expect(toDeliveryPrice('COURIER', 0, freePrices)).toBe(0)
  })
})
