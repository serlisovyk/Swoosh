import { FIELD_ERROR_CODE, type FieldErrors } from '@swoosh/shared'

export const REVIEW_STATUS = {
  PENDING: 'PENDING',
  PUBLISHED: 'PUBLISHED',
  REJECTED: 'REJECTED',
} as const

export const REVIEW_SORT = {
  NEWEST: 'NEWEST',
  HIGHEST_RATING: 'HIGHEST_RATING',
  LOWEST_RATING: 'LOWEST_RATING',
} as const

export const WHITESPACE_PATTERN = /\s+/

export const PHOTO_SIZES_JOB = 'sync-review-photo-sizes'

export const REVIEW_AUTHOR_INDEX = 'reviews_user_id_product_id_unique'

export const FIELDS_BY_CONSTRAINT = new Map<string, FieldErrors>([
  [REVIEW_AUTHOR_INDEX, { productId: FIELD_ERROR_CODE.TAKEN }],
])

export const REVIEW_NOT_FOUND_MESSAGE = 'Review not found'

export const REVIEWED_PRODUCT_NOT_FOUND_MESSAGE = 'Product not found'

export const NOT_RECEIVED_MESSAGE = 'The product was not received'

export const PHOTOS_PENDING_MESSAGE = 'The photos are not processed yet'

export const REVIEW_NOT_INSERTED_MESSAGE = 'No review was inserted'
