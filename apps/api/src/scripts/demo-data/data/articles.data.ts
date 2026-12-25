import type { ArticleSeed } from '../demo-data.types'
import { GUIDES } from './articles-guides.data'
import { NEWS } from './articles-news.data'
import { REVIEW_ARTICLES } from './articles-reviews.data'
import { TIPS } from './articles-tips.data'

export const ARTICLES: ArticleSeed[] = [
  ...NEWS,
  ...GUIDES,
  ...TIPS,
  ...REVIEW_ARTICLES,
]
