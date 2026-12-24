import { FIELD_ERROR_CODE, type FieldErrors } from '@swoosh/shared'

export const ARTICLE_TOPIC = {
  NEWS: 'NEWS',
  ARTICLES: 'ARTICLES',
  TIPS: 'TIPS',
  REVIEWS: 'REVIEWS',
} as const

export const ARTICLE_SLUG_INDEX = 'articles_slug_unique'

export const ARTICLE_PUBLISHED_AT_INDEX = 'articles_published_at_index'

export const ARTICLE_TOPIC_INDEX = 'articles_topic_index'

export const FIELDS_BY_CONSTRAINT = new Map<string, FieldErrors>([
  [ARTICLE_SLUG_INDEX, { slug: FIELD_ERROR_CODE.TAKEN }],
])

export const NOT_BLANK_PATTERN = /\S/

export const ARTICLE_NOT_FOUND_MESSAGE = 'Article not found'

export const ARTICLE_NOT_INSERTED_MESSAGE = 'No article was inserted'

export const ARTICLE_PHOTO_SIZES_JOB = 'sync-article-photo-sizes'
