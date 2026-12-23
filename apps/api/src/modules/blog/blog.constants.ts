import { FIELD_ERROR_CODE, type FieldErrors } from '@swoosh/shared'

export const ARTICLE_SLUG_INDEX = 'articles_slug_unique'

export const ARTICLE_PUBLISHED_AT_INDEX = 'articles_published_at_index'

export const FIELDS_BY_CONSTRAINT = new Map<string, FieldErrors>([
  [ARTICLE_SLUG_INDEX, { slug: FIELD_ERROR_CODE.TAKEN }],
])

export const NOT_BLANK_PATTERN = /\S/

export const PUBLICATION_DATE_MIN = new Date('2000-01-01T00:00:00Z')

export const PUBLICATION_DATE_MAX = new Date('2100-01-01T00:00:00Z')

export const ARTICLE_NOT_FOUND_MESSAGE = 'Article not found'

export const ARTICLE_NOT_INSERTED_MESSAGE = 'No article was inserted'
