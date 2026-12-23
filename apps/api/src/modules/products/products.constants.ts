import { FIELD_ERROR_CODE, type FieldErrors } from '@swoosh/shared'

export const PRODUCT_SLUG_INDEX = 'products_slug_unique'

export const PRODUCT_PRICE_CHECK = 'products_price_check'

export const PRODUCT_OLD_PRICE_CHECK = 'products_old_price_check'

export const PRODUCT_CATEGORY_KEY = 'products_category_id_categories_id_fkey'

export const COLOR_NAME_INDEX = 'product_colors_name_unique'

export const SIZE_INDEX = 'product_sizes_size_unique'

export const STOCK_CHECK = 'product_sizes_stock_check'

export const FIELDS_BY_CONSTRAINT = new Map<string, FieldErrors>([
  [PRODUCT_SLUG_INDEX, { slug: FIELD_ERROR_CODE.TAKEN }],
  [PRODUCT_OLD_PRICE_CHECK, { oldPrice: FIELD_ERROR_CODE.INVALID }],
  [PRODUCT_CATEGORY_KEY, { categoryId: FIELD_ERROR_CODE.INVALID }],
  [COLOR_NAME_INDEX, { colors: FIELD_ERROR_CODE.TAKEN }],
  [STOCK_CHECK, { change: FIELD_ERROR_CODE.INVALID }],
])

export const PRODUCT_NOT_FOUND_MESSAGE = 'Product not found'

export const SIZE_NOT_FOUND_MESSAGE = 'Size not found'

export const PRODUCT_NOT_INSERTED_MESSAGE = 'No product was inserted'

export const CATEGORY_MISSING_MESSAGE = 'A product has no category'

export const MIN_DISCOUNT_PERCENT = 1

export const MAX_DISCOUNT_PERCENT = 99

export const PHOTO_STATE = {
  PENDING: 'PENDING',
  READY: 'READY',
  FAILED: 'FAILED',
} as const

export const PHOTO_KEY_PREFIX = 'files/photos'

export const PHOTO_CONTENT_TYPE = 'image/webp'

export const PHOTO_SIZES_JOB = 'sync-photo-sizes'

export const PHOTO_SIZES_RETRY = { retryLimit: 20, retryDelayMax: 3600 }
