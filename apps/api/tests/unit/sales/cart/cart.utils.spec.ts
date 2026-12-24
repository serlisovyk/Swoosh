import { describe, expect, test } from '@jest/globals'
import type { SizeWithProduct } from '@/modules/catalog/products'
import type { CartItemRow } from '@/modules/sales/cart/cart.types'
import {
  joinItems,
  toCart,
  toFullPriceSum,
} from '@/modules/sales/cart/cart.utils'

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
      promoCode: null,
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
      promoCode: null,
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

describe('joinItems', () => {
  test.each([
    ['adds up', 1, 2, 5, 3],
    ['stops at the stock', 4, 3, 5, 5],
    ['stops at the most of a line', 7, 6, 100, 10],
    ['never lowers the own quantity', 3, 1, 1, 3],
    ['never lowers the quantity of the guest', 1, 3, 0, 3],
  ])('%s', (_, own, guest, stock, quantity) => {
    const ownRow = createRow(own)

    const joined = joinItems(
      'cart',
      [ownRow],
      [{ ...createRow(guest), cartId: 'guest' }],
      [createSize({ stock })],
    )

    expect(joined).toEqual([{ ...ownRow, quantity }])
  })

  test('moves the other lines while the cart has room', () => {
    const own = Array.from({ length: 19 }, (_, index) =>
      createRow(1, String(index)),
    )
    const first = { ...createRow(2, 'first'), cartId: 'guest' }
    const second = { ...createRow(1, 'second'), cartId: 'guest' }

    const joined = joinItems('cart', own, [first, second], [])

    expect(joined).toEqual([{ ...first, cartId: 'cart' }])
  })
})

describe('toFullPriceSum', () => {
  test('adds up only the lines without an old price', () => {
    const sizes = [
      createSize(),
      createSize({ id: 'full', price: 500, oldPrice: null }),
    ]

    const { items } = toCart([createRow(1), createRow(2, 'full')], sizes)

    expect(toFullPriceSum(items)).toBe(1000)
  })
})
