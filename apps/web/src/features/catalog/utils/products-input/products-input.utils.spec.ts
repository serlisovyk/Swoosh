import { describe, expect, test } from '@jest/globals'
import { ADDRESS } from '@/tests/constants'
import { toProductsInput } from './products-input.utils'

describe('toProductsInput', () => {
  test('asks for the usual list', () => {
    expect(toProductsInput(ADDRESS, undefined)).toEqual({
      sizes: [],
      colors: [],
      materials: [],
      sort: 'NEWEST',
      page: 1,
      pageSize: 18,
    })
  })

  test('sends the section, the filters and the prices in cents', () => {
    const address = {
      ...ADDRESS,
      section: {
        title: 'Sale',
        path: '/catalog/sale',
        filter: { hasDiscount: true },
      },
      sizes: ['42', '42.5'],
      colors: ['Black'],
      materials: ['Knit'],
      minPrice: 50,
      maxPrice: 150,
      sort: 'price-asc' as const,
      page: 2,
      pageSize: 9,
    }

    expect(toProductsInput(address, '1')).toEqual({
      hasDiscount: true,
      categoryIds: ['1'],
      sizes: [42, 42.5],
      colors: ['Black'],
      materials: ['Knit'],
      minPrice: 5000,
      maxPrice: 15000,
      sort: 'PRICE_ASC',
      page: 2,
      pageSize: 9,
    })
  })

  test('sends the text of a search and leaves its order to the API', () => {
    const address = { ...ADDRESS, search: 'nike', sort: 'relevance' as const }

    const input = toProductsInput(address, undefined)

    expect(input.search).toBe('nike')
    expect(input.sort).toBeUndefined()
  })

  test('sends a lowest price of zero', () => {
    const address = { ...ADDRESS, minPrice: 0 }

    expect(toProductsInput(address, undefined).minPrice).toBe(0)
  })
})
