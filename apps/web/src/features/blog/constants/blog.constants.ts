import { ERROR_CODE } from '@swoosh/shared'
import { ArticleTopic } from '@/shared/graphql/generated'
import type { BlogTopic } from '../types'

export const ALL_ARTICLES_LABEL = 'All articles'

export const ARTICLES_PAGE_SIZE = 10

export const ARTICLES_MAX_PAGE = 10_000

export const NO_ARTICLE_CODES: string[] = [
  ERROR_CODE.NOT_FOUND,
  ERROR_CODE.VALIDATION_FAILED,
]

export const EMPTY_ARTICLES_PAGE = { total: 0, items: [] }

export const BLOG_TOPICS: Record<ArticleTopic, BlogTopic> = {
  [ArticleTopic.NEWS]: { slug: 'news', label: 'News' },
  [ArticleTopic.ARTICLES]: { slug: 'articles', label: 'Articles' },
  [ArticleTopic.TIPS]: { slug: 'tips', label: 'Tips' },
  [ArticleTopic.REVIEWS]: { slug: 'reviews', label: 'Reviews' },
}
