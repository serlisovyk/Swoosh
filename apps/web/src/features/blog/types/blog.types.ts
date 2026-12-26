import type {
  ArticleTopic,
  ArticleTopicsQuery,
} from '@/shared/graphql/generated'

export type BlogSearchParams = Record<string, string | string[] | undefined>

export type ArticleTopicCounts = ArticleTopicsQuery['articleTopics']

export interface BlogTopic {
  slug: string
  label: string
}

export interface BlogAddress {
  topic?: ArticleTopic
  page: number
}

export interface TopicLink {
  label: string
  href: string
  count: number
  isCurrent: boolean
}
