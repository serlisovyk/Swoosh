import {
  CENTS_IN_DOLLAR,
  NAME_MAX_LENGTH,
  PAGE_NUMBER_MAX,
  PRICE_MAX,
  SIZE_MAX,
  SIZE_MIN,
} from '@swoosh/shared'
import { ROUTES } from '@/shared/config'
import {
  CATALOG_SECTIONS,
  DEFAULT_PAGE_SIZE,
  DEFAULT_SORT,
  FILTER_VALUES_MAX,
  PAGE_NUMBER_PATTERN,
  PAGE_SIZES,
  PRICE_FILTER_PATTERN,
  SIZE_FILTER_PATTERN,
} from '../../constants'
import type {
  CatalogAddress,
  CatalogChanges,
  CatalogSearchParams,
  CatalogSection,
} from '../../types'
import { getDefaultSort, getSortOptions } from '../sort'

export function findCatalogSection(slug: string | undefined) {
  const path = slug === undefined ? ROUTES.CATALOG : `${ROUTES.CATALOG}/${slug}`

  return CATALOG_SECTIONS.find((section) => section.path === path)
}

function readValue(value: string | string[] | undefined) {
  if (typeof value !== 'string') return

  return value
}

function readSearch(value: string | undefined) {
  const search = value?.trim().slice(0, NAME_MAX_LENGTH).trim()

  if (!search) return

  return search
}

function readPage(value: string | undefined) {
  if (!value || !PAGE_NUMBER_PATTERN.test(value)) return 1

  const page = Number(value)

  if (page > PAGE_NUMBER_MAX) return 1

  return page
}

function readPageSize(value: string | undefined) {
  const pageSize = PAGE_SIZES.find((offered) => String(offered) === value)

  return pageSize ?? DEFAULT_PAGE_SIZE
}

function readList(
  value: string | string[] | undefined,
  isValid: (item: string) => boolean,
) {
  const items = [value ?? []].flat().filter(isValid)

  return [...new Set(items)].slice(0, FILTER_VALUES_MAX)
}

function isShoeSize(value: string) {
  const size = Number(value)

  return SIZE_FILTER_PATTERN.test(value) && size >= SIZE_MIN && size <= SIZE_MAX
}

function isName(value: string) {
  return value.length > 0 && value.length <= NAME_MAX_LENGTH
}

function readPrice(value: string | undefined) {
  if (!value || !PRICE_FILTER_PATTERN.test(value)) return

  const price = Number(value)

  if (price * CENTS_IN_DOLLAR > PRICE_MAX) return

  return price
}

function readPrices(searchParams: CatalogSearchParams) {
  const minPrice = readPrice(readValue(searchParams.minPrice))
  const maxPrice = readPrice(readValue(searchParams.maxPrice))

  const isCrossed =
    minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice

  if (isCrossed) return { minPrice: undefined, maxPrice: undefined }

  return { minPrice, maxPrice }
}

function readSort(value: string | undefined, search: string | undefined) {
  const option = getSortOptions(search).find(
    (offered) => offered.value === value,
  )

  return option?.value ?? getDefaultSort(search)
}

export function readCatalogAddress(
  section: CatalogSection,
  searchParams: CatalogSearchParams,
): CatalogAddress {
  const search = readSearch(readValue(searchParams.search))
  const category = readValue(searchParams.category)
  const page = readPage(readValue(searchParams.page))
  const pageSize = readPageSize(readValue(searchParams.pageSize))

  const sizes = readList(searchParams.size, isShoeSize)
  const colors = readList(searchParams.color, isName)
  const materials = readList(searchParams.material, isName)
  const prices = readPrices(searchParams)
  const sort = readSort(readValue(searchParams.sort), search)

  return {
    section,
    search,
    category,
    sizes,
    colors,
    materials,
    ...prices,
    sort,
    page,
    pageSize,
  }
}

function appendFilters(
  searchParams: URLSearchParams,
  { category, sizes, colors, materials, minPrice, maxPrice }: CatalogAddress,
) {
  if (category) searchParams.set('category', category)

  for (const size of sizes) searchParams.append('size', size)

  for (const color of colors) searchParams.append('color', color)

  for (const material of materials) searchParams.append('material', material)

  if (minPrice !== undefined) searchParams.set('minPrice', String(minPrice))

  if (maxPrice !== undefined) searchParams.set('maxPrice', String(maxPrice))
}

export function hasFilters(address: CatalogAddress) {
  const searchParams = new URLSearchParams()

  appendFilters(searchParams, address)

  return searchParams.size > 0
}

export function isListVariant(address: CatalogAddress) {
  const { section, search, category, sort, pageSize } = address

  const isCategoryInSection =
    category !== undefined && section.path !== ROUTES.CATALOG
  const hasListFilters = hasFilters({ ...address, category: undefined })

  return (
    search !== undefined ||
    isCategoryInSection ||
    hasListFilters ||
    sort !== DEFAULT_SORT ||
    pageSize !== DEFAULT_PAGE_SIZE
  )
}

export function changeAddress(
  address: CatalogAddress,
  changes: CatalogChanges,
): CatalogAddress {
  return { ...address, ...changes, page: 1 }
}

export function getCatalogHref(address: CatalogAddress) {
  const { section, search, sort, page, pageSize } = address

  const searchParams = new URLSearchParams()

  if (search) searchParams.set('search', search)

  appendFilters(searchParams, address)

  if (sort !== getDefaultSort(search)) searchParams.set('sort', sort)

  if (page > 1) searchParams.set('page', String(page))

  if (pageSize !== DEFAULT_PAGE_SIZE) {
    searchParams.set('pageSize', String(pageSize))
  }

  const query = searchParams.toString()

  if (!query) return section.path

  return `${section.path}?${query}`
}
