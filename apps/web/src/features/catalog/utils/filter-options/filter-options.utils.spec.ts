import { describe, expect, test } from '@jest/globals'
import { ADDRESS, BOOTS, PRODUCT_FILTERS, SNEAKERS } from '@/tests/constants'
import { toFilterOptions } from './filter-options.utils'

describe('toFilterOptions', () => {
  test('gives the values of the API, the prices in whole dollars around them', () => {
    const options = toFilterOptions(PRODUCT_FILTERS, ADDRESS, undefined)

    expect(options).toEqual({
      categories: [SNEAKERS, BOOTS],
      sizes: ['42', '42.5', '43'],
      colors: ['Black', 'White'],
      materials: ['Knit', 'Leather'],
      price: { min: 39, max: 220 },
    })
  })

  test('keeps what is chosen and no longer on sale', () => {
    const address = {
      ...ADDRESS,
      sizes: ['40'],
      colors: ['Pink'],
      materials: ['Felt'],
    }

    const sandals = { name: 'Sandals', slug: 'sandals' }

    const options = toFilterOptions(PRODUCT_FILTERS, address, sandals)

    expect(options.categories).toEqual([SNEAKERS, BOOTS, sandals])
    expect(options.sizes).toEqual(['40', '42', '42.5', '43'])
    expect(options.colors).toEqual(['Black', 'White', 'Pink'])
    expect(options.materials).toEqual(['Knit', 'Leather', 'Felt'])
  })

  test.each([
    { minPrice: null, maxPrice: null },
    { minPrice: 5000, maxPrice: 5000 },
  ])('has no range of prices for %j', (prices) => {
    const filters = { ...PRODUCT_FILTERS, ...prices }

    const options = toFilterOptions(filters, ADDRESS, undefined)

    expect(options.price).toBeUndefined()
  })
})
