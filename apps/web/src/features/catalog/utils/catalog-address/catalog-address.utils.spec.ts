import { describe, expect, test } from '@jest/globals'
import { ADDRESS } from '@/tests/constants'
import { NO_FILTERS } from '../../constants'
import {
  changeAddress,
  findCatalogSection,
  getCatalogHref,
  hasFilters,
  readCatalogAddress,
} from './catalog-address.utils'

const ALL = { title: 'Catalog', path: '/catalog', filter: {} }

const USUAL = { ...ADDRESS, section: ALL }

describe('findCatalogSection', () => {
  test.each([
    [undefined, 'Catalog', {}],
    ['men', "Men's", { genders: ['MEN'] }],
    ['women', "Women's", { genders: ['WOMEN'] }],
    ['kids', "Kids'", { genders: ['KIDS'] }],
    ['sale', 'Sale', { hasDiscount: true }],
    ['new', 'New', { isNew: true }],
    ['hits', 'Hits', { isHit: true }],
  ])('finds the section %s', (slug, title, filter) => {
    const section = findCatalogSection(slug)

    expect(section?.title).toBe(title)
    expect(section?.filter).toEqual(filter)
  })

  test.each(['boots', 'MEN', ''])('knows no section "%s"', (slug) => {
    expect(findCatalogSection(slug)).toBeUndefined()
  })
})

describe('readCatalogAddress', () => {
  test('gives the usual list without parameters', () => {
    expect(readCatalogAddress(ALL, {})).toEqual(USUAL)
  })

  test('reads the category, the page and its size', () => {
    const searchParams = { category: 'running', page: '2', pageSize: '9' }

    const address = readCatalogAddress(ALL, searchParams)

    expect(address).toEqual({
      ...USUAL,
      category: 'running',
      page: 2,
      pageSize: 9,
    })
  })

  test.each(['abc', '0', '-1', '1.5', '02', '1e3', ' 2', '10001', ''])(
    'drops the page "%s"',
    (page) => {
      expect(readCatalogAddress(ALL, { page }).page).toBe(1)
    },
  )

  test('takes the last page that the API takes', () => {
    expect(readCatalogAddress(ALL, { page: '10000' }).page).toBe(10000)
  })

  test.each(['-5', '1000', '10', 'abc', ''])(
    'drops the page size "%s"',
    (pageSize) => {
      expect(readCatalogAddress(ALL, { pageSize }).pageSize).toBe(18)
    },
  )

  test('reads the filters and the sort', () => {
    const searchParams = {
      size: ['42', '42.5'],
      color: ['Black', 'Black, white'],
      material: 'Knit',
      minPrice: '50',
      maxPrice: '150',
      sort: 'price-asc',
    }

    const address = readCatalogAddress(ALL, searchParams)

    expect(address).toEqual({
      ...USUAL,
      sizes: ['42', '42.5'],
      colors: ['Black', 'Black, white'],
      materials: ['Knit'],
      minPrice: 50,
      maxPrice: 150,
      sort: 'price-asc',
    })
  })

  test.each(['abc', '14', '61', '042', '42.0', '42.55', '4e1', ''])(
    'drops the size of a shoe "%s"',
    (size) => {
      expect(readCatalogAddress(ALL, { size }).sizes).toEqual([])
    },
  )

  test.each(['', 'a'.repeat(101)])('drops the color "%s"', (color) => {
    expect(readCatalogAddress(ALL, { color }).colors).toEqual([])
  })

  test('takes a value of a list once, and at most 50 of them', () => {
    const colors = Array.from({ length: 60 }, (_, index) => `Color ${index}`)

    const address = readCatalogAddress(ALL, {
      color: ['Color 0', ...colors],
    })

    expect(address.colors).toEqual(colors.slice(0, 50))
  })

  test.each(['-1', '1.5', '05', 'abc', '1000001', ''])(
    'drops the price "%s"',
    (price) => {
      const address = readCatalogAddress(ALL, {
        minPrice: price,
        maxPrice: price,
      })

      expect(address).toEqual(USUAL)
    },
  )

  test('takes the prices from zero to the highest of the API', () => {
    const address = readCatalogAddress(ALL, {
      minPrice: '0',
      maxPrice: '1000000',
    })

    expect(address.minPrice).toBe(0)
    expect(address.maxPrice).toBe(1_000_000)
  })

  test('drops a lowest price above the highest one', () => {
    const address = readCatalogAddress(ALL, {
      minPrice: '200',
      maxPrice: '100',
    })

    expect(address).toEqual(USUAL)
  })

  test.each(['newest', 'PRICE_ASC', 'popular', ''])(
    'keeps the newest first with the sort "%s"',
    (sort) => {
      expect(readCatalogAddress(ALL, { sort }).sort).toBe('newest')
    },
  )

  test('drops what is written twice', () => {
    const searchParams = {
      category: ['running', 'boots'],
      page: ['2', '3'],
      pageSize: ['9', '12'],
      minPrice: ['1', '2'],
      sort: ['oldest', 'price-asc'],
    }

    expect(readCatalogAddress(ALL, searchParams)).toEqual(USUAL)
  })
})

describe('readCatalogAddress with a search', () => {
  test('trims the text and puts the most alike first', () => {
    const address = readCatalogAddress(ALL, { search: '  Air Max  ' })

    expect(address).toEqual({ ...USUAL, search: 'Air Max', sort: 'relevance' })
  })

  test('cuts the text to 100 characters', () => {
    const search = `${'a'.repeat(99)} b`

    const address = readCatalogAddress(ALL, { search })

    expect(address.search).toBe('a'.repeat(99))
  })

  test.each(['', '   ', ['nike', 'puma']])('drops the search %j', (search) => {
    expect(readCatalogAddress(ALL, { search })).toEqual(USUAL)
  })

  test.each(['newest', 'price-asc'])('keeps the chosen sort "%s"', (sort) => {
    const address = readCatalogAddress(ALL, { search: 'nike', sort })

    expect(address.sort).toBe(sort)
  })

  test('has no most alike without a search', () => {
    expect(readCatalogAddress(ALL, { sort: 'relevance' }).sort).toBe('newest')
  })
})

describe('changeAddress', () => {
  test('puts the changes in and opens the first page', () => {
    const address = { ...USUAL, category: 'running', page: 5 }

    expect(changeAddress(address, { sizes: ['42'] })).toEqual({
      ...USUAL,
      category: 'running',
      sizes: ['42'],
      page: 1,
    })
  })
})

describe('getCatalogHref', () => {
  test('writes nothing that is usual', () => {
    expect(getCatalogHref(USUAL)).toBe('/catalog')
  })

  test('writes the category, the page and its size', () => {
    const address = { ...USUAL, category: 'running', page: 2, pageSize: 9 }

    expect(getCatalogHref(address)).toBe(
      '/catalog?category=running&page=2&pageSize=9',
    )
  })

  test('writes the filters and the sort, a value of a list at a time', () => {
    const address = {
      ...USUAL,
      sizes: ['42', '43'],
      colors: ['Dark navy'],
      materials: ['Knit'],
      minPrice: 0,
      maxPrice: 150,
      sort: 'price-desc' as const,
    }

    expect(getCatalogHref(address)).toBe(
      '/catalog?size=42&size=43&color=Dark+navy&material=Knit&minPrice=0&maxPrice=150&sort=price-desc',
    )
  })

  test('keeps the path of the section', () => {
    const section = { title: 'Sale', path: '/catalog/sale', filter: {} }

    expect(getCatalogHref({ ...USUAL, section, page: 3 })).toBe(
      '/catalog/sale?page=3',
    )
  })
})

describe('getCatalogHref with a search', () => {
  const found = { ...USUAL, search: 'air max', sort: 'relevance' as const }

  test('writes the text and not the usual order of a search', () => {
    expect(getCatalogHref(found)).toBe('/catalog?search=air+max')
  })

  test('writes the newest first when it is chosen', () => {
    expect(getCatalogHref({ ...found, sort: 'newest' })).toBe(
      '/catalog?search=air+max&sort=newest',
    )
  })

  test('keeps the text when the filters are reset', () => {
    const filtered = { ...found, sizes: ['42'], page: 3 }

    const address = changeAddress(filtered, NO_FILTERS)

    expect(getCatalogHref(address)).toBe('/catalog?search=air+max')
  })
})

describe('hasFilters', () => {
  test('says that the search, the sort and the pages are no filters', () => {
    const address = {
      ...USUAL,
      search: 'nike',
      sort: 'oldest' as const,
      page: 2,
      pageSize: 9,
    }

    expect(hasFilters(address)).toBe(false)
  })

  test.each([
    { category: 'running' },
    { sizes: ['42'] },
    { colors: ['Black'] },
    { materials: ['Knit'] },
    { minPrice: 0 },
    { maxPrice: 100 },
  ])('finds the filter %j', (filter) => {
    expect(hasFilters({ ...USUAL, ...filter })).toBe(true)
  })
})
