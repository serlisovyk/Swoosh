import { FIELD_ERROR_CODE, type FieldErrors } from '@swoosh/shared'

export const CATEGORIES_LIMIT = 100

export const CATEGORY_NAME_INDEX = 'categories_name_unique'

export const CATEGORY_SLUG_INDEX = 'categories_slug_unique'

export const FIELDS_BY_CONSTRAINT = new Map<string, FieldErrors>([
  [CATEGORY_NAME_INDEX, { name: FIELD_ERROR_CODE.TAKEN }],
  [CATEGORY_SLUG_INDEX, { slug: FIELD_ERROR_CODE.TAKEN }],
])

export const FOREIGN_KEY_VIOLATION = '23503'

export const CATEGORY_IN_USE_MESSAGE = 'The category has products'

export const CATEGORY_NOT_FOUND_MESSAGE = 'Category not found'

export const CATEGORY_NOT_INSERTED_MESSAGE = 'No category was inserted'
