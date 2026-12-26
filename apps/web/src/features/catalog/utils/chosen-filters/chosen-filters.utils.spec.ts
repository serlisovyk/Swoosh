import { describe, expect, test } from '@jest/globals'
import { ADDRESS, SNEAKERS } from '@/tests/constants'
import { listChosenFilters } from './chosen-filters.utils'

describe('listChosenFilters', () => {
  test('has nothing without filters', () => {
    expect(listChosenFilters(ADDRESS, [SNEAKERS])).toEqual([])
  })

  test('names each value and what takes it away', () => {
    const address = {
      ...ADDRESS,
      category: 'sneakers',
      sizes: ['42', '43'],
      colors: ['Black'],
      materials: ['Knit'],
      minPrice: 50,
      maxPrice: 150,
    }

    const chosen = listChosenFilters(address, [SNEAKERS])

    expect(chosen.map(({ label }) => label)).toEqual([
      'Sneakers',
      'Price from $50 to $150',
      'Size 42',
      'Size 43',
      'Black',
      'Knit',
    ])
    expect(chosen.map(({ changes }) => changes)).toEqual([
      { category: undefined },
      { minPrice: undefined, maxPrice: undefined },
      { sizes: ['43'] },
      { sizes: ['42'] },
      { colors: [] },
      { materials: [] },
    ])
  })

  test.each([
    [{ minPrice: 0 }, 'Price from $0'],
    [{ maxPrice: 150 }, 'Price up to $150'],
  ])('names the price %j as "%s"', (price, label) => {
    const chosen = listChosenFilters({ ...ADDRESS, ...price }, [])

    expect(chosen.map((filter) => filter.label)).toEqual([label])
  })
})
