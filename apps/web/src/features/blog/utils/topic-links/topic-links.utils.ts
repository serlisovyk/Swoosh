import type { ArticleTopic } from '@/shared/graphql/generated'
import { ALL_ARTICLES_LABEL, BLOG_TOPICS } from '../../constants'
import type { ArticleTopicCounts, TopicLink } from '../../types'
import { getBlogHref } from '../blog-address'

export function getTopicLinks(
  counts: ArticleTopicCounts,
  chosen?: ArticleTopic,
): TopicLink[] {
  const total = counts.reduce((sum, { count }) => sum + count, 0)

  const allLink = {
    label: ALL_ARTICLES_LABEL,
    href: getBlogHref({ page: 1 }),
    count: total,
    isCurrent: !chosen,
  }
  const topicLinks = counts.map(({ topic, count }) => ({
    label: BLOG_TOPICS[topic].label,
    href: getBlogHref({ topic, page: 1 }),
    count,
    isCurrent: topic === chosen,
  }))

  return [allLink, ...topicLinks]
}
