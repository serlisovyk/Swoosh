import { FIELD_ERROR_CODE, type FieldErrors } from '@swoosh/shared'
import { minutes } from '@/shared/utils'

export const PHOTO_SIZES_JOB = 'sync-review-photo-sizes'

export const REVIEW_AUTHOR_INDEX = 'reviews_user_id_product_id_unique'

export const REVIEW_NOT_FOUND_MESSAGE = 'Review not found'

export const WHITESPACE_PATTERN = /\s+/

export const GUEST_REVIEWS_LIMIT = { limit: 30, ttl: minutes(1) }

export const FIELDS_BY_CONSTRAINT = new Map<string, FieldErrors>([
  [REVIEW_AUTHOR_INDEX, { productId: FIELD_ERROR_CODE.TAKEN }],
])
