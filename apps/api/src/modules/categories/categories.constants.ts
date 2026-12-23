export const CATEGORIES_LIMIT = 100

export const CATEGORY_NAME_INDEX = 'categories_name_unique'

export const CATEGORY_SLUG_INDEX = 'categories_slug_unique'

export const FIELD_BY_UNIQUE_INDEX = new Map([
  [CATEGORY_NAME_INDEX, 'name'],
  [CATEGORY_SLUG_INDEX, 'slug'],
])

export const CATEGORY_NOT_FOUND_MESSAGE = 'Category not found'

export const CATEGORY_NOT_INSERTED_MESSAGE = 'No category was inserted'
