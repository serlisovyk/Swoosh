import { ROUTES } from '@/shared/config'
import {
  CATALOG_SECTIONS,
  DEFAULT_PAGE_SIZE,
  MAX_PAGE,
  PAGE_NUMBER_PATTERN,
  PAGE_SIZES,
} from '../../constants'
import type {
  CatalogAddress,
  CatalogSearchParams,
  CatalogSection,
} from '../../types'

export function findCatalogSection(slug: string | undefined) {
  const path = slug === undefined ? ROUTES.CATALOG : `${ROUTES.CATALOG}/${slug}`

  return CATALOG_SECTIONS.find((section) => section.path === path)
}

function readValue(value: string | string[] | undefined) {
  if (typeof value !== 'string') return

  return value
}

function readPage(value: string | undefined) {
  if (!value || !PAGE_NUMBER_PATTERN.test(value)) return 1

  const page = Number(value)

  if (page > MAX_PAGE) return 1

  return page
}

function readPageSize(value: string | undefined) {
  const pageSize = PAGE_SIZES.find((offered) => String(offered) === value)

  return pageSize ?? DEFAULT_PAGE_SIZE
}

export function readCatalogAddress(
  section: CatalogSection,
  searchParams: CatalogSearchParams,
): CatalogAddress {
  const category = readValue(searchParams.category)
  const page = readPage(readValue(searchParams.page))
  const pageSize = readPageSize(readValue(searchParams.pageSize))

  return { section, category, page, pageSize }
}

export function getCatalogHref({
  section,
  category,
  page,
  pageSize,
}: CatalogAddress) {
  const searchParams = new URLSearchParams()

  if (category) searchParams.set('category', category)

  if (page > 1) searchParams.set('page', String(page))

  if (pageSize !== DEFAULT_PAGE_SIZE) {
    searchParams.set('pageSize', String(pageSize))
  }

  const query = searchParams.toString()

  if (!query) return section.path

  return `${section.path}?${query}`
}
