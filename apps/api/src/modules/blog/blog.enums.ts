import { registerEnumType } from '@nestjs/graphql'

export const ARTICLE_TOPIC = {
  NEWS: 'NEWS',
  ARTICLES: 'ARTICLES',
  TIPS: 'TIPS',
  REVIEWS: 'REVIEWS',
} as const

export type ArticleTopic = (typeof ARTICLE_TOPIC)[keyof typeof ARTICLE_TOPIC]

registerEnumType(ARTICLE_TOPIC, { name: 'ArticleTopic' })
