import { ERROR_CODE } from '@swoosh/shared'
import { ROUTES } from '@/shared/config'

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
}

export const PAGE_PHOTO_SIZES = {
  LARGE: '(width >= 1200px) 671px, (width >= 768px) 45vw, 100vw',
  SMALL: '(width >= 1200px) 326px, (width >= 768px) 23vw, 28vw',
}
