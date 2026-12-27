import { ArticleTopic } from '@/shared/graphql/generated'
import type {
  ArticleCardFragment,
  ArticleQuery,
  ArticleTopicsQuery,
} from '@/shared/graphql/generated'

export const ARTICLE_TOPIC_COUNTS: ArticleTopicsQuery['articleTopics'] = [
  { __typename: 'ArticleTopicCount', topic: ArticleTopic.NEWS, count: 7 },
  { __typename: 'ArticleTopicCount', topic: ArticleTopic.ARTICLES, count: 5 },
  { __typename: 'ArticleTopicCount', topic: ArticleTopic.TIPS, count: 6 },
  { __typename: 'ArticleTopicCount', topic: ArticleTopic.REVIEWS, count: 0 },
]

const ARTICLE_COVER = {
  __typename: 'ArticlePhoto' as const,
  alt: 'White sneakers on a mat',
  sizes: [
    {
      __typename: 'PhotoSize' as const,
      url: 'http://localhost:8334/cover-360.webp',
      width: 360,
    },
    {
      __typename: 'PhotoSize' as const,
      url: 'http://localhost:8334/cover-1920.webp',
      width: 1920,
    },
  ],
}

export const TIPS_PREVIEW: ArticleCardFragment = {
  __typename: 'ArticlePreview',
  id: '1',
  slug: 'white-soles',
  title: 'Keeping white soles white',
  summary: 'How to clean a white sole.',
  topic: ArticleTopic.TIPS,
  publishedAt: '2026-08-27T09:00:00.000Z',
  cover: ARTICLE_COVER,
}

export const TIPS_ARTICLE: NonNullable<ArticleQuery['article']> = {
  __typename: 'Article',
  id: '1',
  title: 'Keeping white soles white',
  summary: 'How to clean the soles and keep them clean.',
  topic: ArticleTopic.TIPS,
  publishedAt: '2026-08-27T09:00:00.000Z',
  text: 'Take the laces out first.',
  cover: ARTICLE_COVER,
  photos: [],
}
