import { registerEnumType } from '@nestjs/graphql'

export const ARTICLE_TOPIC = {
  NEWS: 'NEWS',
  ARTICLES: 'ARTICLES',
  TIPS: 'TIPS',
  REVIEWS: 'REVIEWS',
} as const

export type ArticleTopic = (typeof ARTICLE_TOPIC)[keyof typeof ARTICLE_TOPIC]

registerEnumType(ARTICLE_TOPIC, {
  name: 'ArticleTopic',
  description: 'The topic of an article of the blog',
  valuesMap: {
    REVIEWS: {
      description: 'Articles that review products, not the reviews of buyers',
    },
  },
})
