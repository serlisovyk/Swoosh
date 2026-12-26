import { describe, expect, test } from '@jest/globals'
import {
  findCatalogSection,
  getCatalogHref,
  readCatalogAddress,
} from './catalog-address.utils'

const ALL = { title: 'Catalog', path: '/catalog', filter: {} }

const USUAL = { section: ALL, category: undefined, page: 1, pageSize: 18 }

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
      section: ALL,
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

  test('drops what is written twice', () => {
    const searchParams = {
      category: ['running', 'boots'],
      page: ['2', '3'],
      pageSize: ['9', '12'],
    }

    expect(readCatalogAddress(ALL, searchParams)).toEqual(USUAL)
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

  test('keeps the path of the section', () => {
    const section = { title: 'Sale', path: '/catalog/sale', filter: {} }

    expect(getCatalogHref({ ...USUAL, section, page: 3 })).toBe(
      '/catalog/sale?page=3',
    )
  })
})
