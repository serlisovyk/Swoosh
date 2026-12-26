import { ROUTES } from '@/shared/config'
import type { CatalogPage, CatalogSection } from '../types'

export const PAGE_NUMBER_PATTERN = /^[1-9]\d*$/

export const DEFAULT_PAGE_SIZE = 18

export const MAX_PAGE = 10_000

export const PAGE_SIZES = [9, 12, DEFAULT_PAGE_SIZE, 24]

export const EMPTY_CATALOG_PAGE: CatalogPage = { total: 0, items: [] }

export const CATALOG_SECTIONS: CatalogSection[] = [
  { title: 'Catalog', path: ROUTES.CATALOG, filter: {} },
  { title: "Men's", path: ROUTES.MEN, filter: { genders: ['MEN'] } },
  { title: "Women's", path: ROUTES.WOMEN, filter: { genders: ['WOMEN'] } },
  { title: "Kids'", path: ROUTES.KIDS, filter: { genders: ['KIDS'] } },
  { title: 'Sale', path: ROUTES.SALE, filter: { hasDiscount: true } },
  { title: 'New', path: ROUTES.NEW, filter: { isNew: true } },
  { title: 'Hits', path: ROUTES.HITS, filter: { isHit: true } },
]
