import { ARTICLE_TOPIC_LABELS, ERROR_CODE } from '@swoosh/shared'
import { ROUTES } from '@/shared/config'
import { ArticleTopic } from '@/shared/graphql/generated'
import type { ArticlesPage, BlogTopic } from '../types'

export const ALL_ARTICLES_LABEL = 'All articles'

export const TOP_HEADING_LEVEL = 2

export const DEEPEST_HEADING_LEVEL = 6

export const ARTICLES_PAGE_SIZE = 10

export const EAGER_ARTICLES = 2

export const EXTERNAL_ADDRESS_PATTERN = /^(https?:)?\/\//i

export const NO_ARTICLE_CODES: string[] = [
  ERROR_CODE.NOT_FOUND,
  ERROR_CODE.VALIDATION_FAILED,
]

export const BLOG_LINK = { label: 'Blog', href: ROUTES.BLOG }

export const NEW_TAB = { target: '_blank', rel: 'noreferrer' }

export const TOPICS_SECTION = { id: 'topics', title: 'Topics' }

export const EMPTY_ARTICLES_PAGE: ArticlesPage = { total: 0, items: [] }

export const BLOG_TOPICS: Record<ArticleTopic, BlogTopic> = {
  [ArticleTopic.NEWS]: { slug: 'news', label: ARTICLE_TOPIC_LABELS.NEWS },
  [ArticleTopic.ARTICLES]: {
    slug: 'articles',
    label: ARTICLE_TOPIC_LABELS.ARTICLES,
  },
  [ArticleTopic.TIPS]: { slug: 'tips', label: ARTICLE_TOPIC_LABELS.TIPS },
  [ArticleTopic.REVIEWS]: {
    slug: 'reviews',
    label: ARTICLE_TOPIC_LABELS.REVIEWS,
  },
}

export const SKELETON_ARTICLE_KEYS = ['first', 'second', 'third', 'fourth']

export const ARTICLE_PHOTO_SIZES = {
  CARD: '(width >= 1200px) 498px, (width >= 768px) 50vw, 100vw',
  ARTICLE: '(width >= 1200px) 1015px, 100vw',
}
