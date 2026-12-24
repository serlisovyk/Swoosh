import { describe, expect, test } from '@jest/globals'
import {
  toChangedSizes,
  toDiscountPercent,
  toProductRating,
  toReturnedSizes,
} from '@/modules/catalog/products/products.utils'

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

describe('toReturnedSizes', () => {
  test('adds each quantity to its own size', () => {
    const rows = [
      { id: 'a', colorId: 'white', size: 42, stock: 1 },
      { id: 'b', colorId: 'white', size: 43, stock: 5 },
    ]
    const returned = [
      { sizeId: 'b', quantity: 3 },
      { sizeId: null, quantity: 7 },
      { sizeId: 'a', quantity: 2 },
    ]

    expect(toReturnedSizes(rows, returned)).toEqual([
      { id: 'a', colorId: 'white', size: 42, stock: 3 },
      { id: 'b', colorId: 'white', size: 43, stock: 8 },
    ])
  })
})

describe('toChangedSizes', () => {
  const rows = [
    { id: 'a', colorId: 'white', size: 42, stock: 1 },
    { id: 'b', colorId: 'white', size: 43, stock: 5 },
  ]

  test('counts the new stocks in the order of the changes', () => {
    const changes = [
      { sizeId: 'b', change: -5 },
      { sizeId: 'a', change: 2 },
    ]

    expect(toChangedSizes(rows, changes)).toEqual([
      { id: 'b', colorId: 'white', size: 43, stock: 0 },
      { id: 'a', colorId: 'white', size: 42, stock: 3 },
    ])
  })

  test('names every wrong line', () => {
    const changes = [
      { sizeId: 'b', change: -6 },
      { sizeId: 'a', change: 2 },
      { sizeId: 'c', change: 1 },
    ]

    const fields = {
      'changes.0.change': 'INVALID',
      'changes.2.sizeId': 'INVALID',
    }

    expect(() => toChangedSizes(rows, changes)).toThrow(
      expect.objectContaining({ fields }),
    )
  })
})

describe('toProductRating', () => {
  test('gives no average and five zeros without a review', () => {
    expect(toProductRating([])).toEqual({
      average: null,
      count: 0,
      breakdown: [
        { rating: 5, count: 0 },
        { rating: 4, count: 0 },
        { rating: 3, count: 0 },
        { rating: 2, count: 0 },
        { rating: 1, count: 0 },
      ],
    })
  })

  test('counts the reviews and puts each rating in its place', () => {
    const counts = [
      { rating: 1, count: 1 },
      { rating: 5, count: 3 },
    ]

    expect(toProductRating(counts)).toEqual({
      average: 4,
      count: 4,
      breakdown: [
        { rating: 5, count: 3 },
        { rating: 4, count: 0 },
        { rating: 3, count: 0 },
        { rating: 2, count: 0 },
        { rating: 1, count: 1 },
      ],
    })
  })

  test.each([
    [[5, 4, 4, 4], 4.3],
    [[5, 5, 4], 4.7],
    [[4, 4, 5], 4.3],
    [[...Array<number>(24).fill(5), 4], 5],
    [[1], 1],
  ])('rounds the average of %j to one decimal, half up', (ratings, average) => {
    const grouped = Map.groupBy(ratings, (rating) => rating)

    const rows = [...grouped].map(([rating, same]) => ({
      rating,
      count: same.length,
    }))

    expect(toProductRating(rows).average).toBe(average)
  })
})
