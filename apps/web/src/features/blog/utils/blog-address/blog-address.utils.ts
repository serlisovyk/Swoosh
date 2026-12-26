import { ROUTES } from '@/shared/config'
import { ArticleTopic } from '@/shared/graphql/generated'
import { readPageNumber } from '@/shared/utils/page-address'
import {
  ARTICLES_MAX_PAGE,
  ARTICLES_PAGE_SIZE,
  BLOG_TOPICS,
} from '../../constants'
import type { BlogAddress, BlogSearchParams } from '../../types'

export function readBlogAddress(searchParams: BlogSearchParams): BlogAddress {
  const { topic: slug, page } = searchParams

  const topic = Object.values(ArticleTopic).find(
    (offered) => BLOG_TOPICS[offered].slug === slug,
  )
  const pageValue = typeof page === 'string' ? page : null

  return { topic, page: readPageNumber(pageValue, ARTICLES_MAX_PAGE) }
}

export function getBlogHref({ topic, page }: BlogAddress) {
  const searchParams = new URLSearchParams()

  if (topic) searchParams.set('topic', BLOG_TOPICS[topic].slug)

  if (page > 1) searchParams.set('page', String(page))

  const query = searchParams.toString()

  if (!query) return ROUTES.BLOG

  return `${ROUTES.BLOG}?${query}`
}

export function toArticlesInput({ topic, page }: BlogAddress) {
  return { topic, page, pageSize: ARTICLES_PAGE_SIZE }
}
