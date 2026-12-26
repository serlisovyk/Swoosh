import { ERROR_CODE } from '@swoosh/shared'
import { ROUTES } from '@/shared/config'
import type { SizeTableRow } from '../types'

export const SIMILAR_PRODUCTS_MAX = 12

export const PRODUCT_DETAILS_ID = 'product-details'

export const NO_PRODUCT_CODES: string[] = [
  ERROR_CODE.NOT_FOUND,
  ERROR_CODE.VALIDATION_FAILED,
]

export const CATALOG_LINK = { label: 'Catalog', href: ROUTES.CATALOG }

export const PRODUCT_TABS = {
  DESCRIPTION: { id: 'description', label: 'Description' },
  CHARACTERISTICS: { id: 'characteristics', label: 'Characteristics' },
  REVIEWS: { id: 'reviews', label: 'Reviews' },
}

export const PAGE_PHOTO_SIZES = {
  LARGE: '(width >= 1200px) 671px, (width >= 768px) 45vw, 100vw',
  SMALL: '(width >= 1200px) 326px, (width >= 768px) 23vw, 28vw',
}

export const SIZE_TABLE_ROWS: SizeTableRow[] = [
  { footLength: 17, eu: 28, us: '11C' },
  { footLength: 18, eu: 29, us: '12C' },
  { footLength: 18.5, eu: 30, us: '12.5C' },
  { footLength: 19, eu: 31, us: '13C' },
  { footLength: 20, eu: 32, us: '1Y' },
  { footLength: 20.5, eu: 33, us: '1.5Y' },
  { footLength: 22.5, eu: 36, us: '5.5' },
  { footLength: 23.5, eu: 37, us: '6' },
  { footLength: 24.5, eu: 38, us: '6.5' },
  { footLength: 25, eu: 39, us: '7.5' },
  { footLength: 25.5, eu: 40, us: '8' },
  { footLength: 26, eu: 41, us: '8.5' },
  { footLength: 26.5, eu: 42, us: '9' },
  { footLength: 27.5, eu: 43, us: '10' },
  { footLength: 28, eu: 44, us: '10.5' },
  { footLength: 29, eu: 45, us: '11.5' },
  { footLength: 29.5, eu: 46, us: '12' },
]
