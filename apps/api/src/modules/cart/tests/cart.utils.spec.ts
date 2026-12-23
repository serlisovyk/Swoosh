import { describe, expect, test } from '@jest/globals'
import type { SizeWithProduct } from '@/modules/products'
import { toCart } from '../cart.utils'
import type { CartItemRow } from '../cart.types'

function createSize(changes: Partial<SizeWithProduct> = {}): SizeWithProduct {
  return {
    id: 'size',
    size: 42,
    stock: 5,
    color: 'White',
    name: 'Air Max',
    slug: 'air-max',
    price: 9000,
    oldPrice: 12_000,
    isWithdrawn: false,
    photo: null,
    ...changes,
  }
}

function createRow(quantity: number, sizeId = 'size'): CartItemRow {
  return { cartId: 'cart', sizeId, quantity, createdAt: new Date() }
}

describe('toCart', () => {
  test('is empty without lines', () => {
    expect(toCart([], [])).toEqual({
      items: [],
      subtotal: 0,
      discount: 0,
      total: 0,
    })
  })

  test('counts the price, the discount and the sum of a line', () => {
    const cart = toCart([createRow(2)], [createSize()])

    expect(cart).toEqual({
      items: [
        {
          sizeId: 'size',
          size: 42,
          color: 'White',
          name: 'Air Max',
          slug: 'air-max',
          price: 9000,
          oldPrice: 12_000,
          photo: null,
          quantity: 2,
          maxQuantity: 5,
          state: 'AVAILABLE',
          sum: 18_000,
        },
      ],
      subtotal: 24_000,
      discount: 6000,
      total: 18_000,
    })
  })

  test.each([
    ['the stock that covers it', { stock: 3 }, 'AVAILABLE', 3, 3],
    ['less than was chosen', { stock: 2 }, 'NOT_ENOUGH_STOCK', 2, 2],
    ['nothing in stock', { stock: 0 }, 'OUT_OF_STOCK', 0, 0],
    ['a withdrawn product', { isWithdrawn: true }, 'WITHDRAWN', 0, 0],
    ['more stock than a line holds', { stock: 50 }, 'AVAILABLE', 10, 3],
  ])('marks %s', (_, changes, state, maxQuantity, counted) => {
    const cart = toCart([createRow(3)], [createSize(changes)])

    expect(cart.items[0]).toMatchObject({
      quantity: 3,
      maxQuantity,
      state,
      sum: counted * 9000,
    })
    expect(cart.total).toBe(counted * 9000)
    expect(cart.discount).toBe(counted * 3000)
  })

  test('adds up the lines in their order, without an old price too', () => {
    const sizes = [
      createSize(),
      createSize({ id: 'other', price: 500, oldPrice: null }),
    ]

    const cart = toCart([createRow(2, 'other'), createRow(1)], sizes)

    expect(cart.items.map(({ sizeId }) => sizeId)).toEqual(['other', 'size'])
    expect(cart).toMatchObject({
      subtotal: 13_000,
      discount: 3000,
      total: 10_000,
    })
  })

  test('leaves out a line whose size is gone', () => {
    expect(toCart([createRow(1, 'gone')], [createSize()]).items).toEqual([])
  })
})
