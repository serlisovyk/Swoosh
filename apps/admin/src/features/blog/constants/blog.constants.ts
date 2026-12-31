import { ARTICLE_TOPIC_LABELS } from '@swoosh/shared'
import { ArticleTopic } from '@/shared/graphql/generated'
import { ALL_OPTION } from '@/shared/list'
import type { StatusTone } from '@/shared/types'
import type { ArticleState, TopicOption } from '../types'

export const ARTICLES_PAGE_SIZE = 20

export const TOPIC_PARAMETER = 'topic'

export const NO_ARTICLE_FILTERS = { [TOPIC_PARAMETER]: '' }

export const ARTICLE_STATE = {
  PUBLISHED: 'PUBLISHED',
  DRAFT: 'DRAFT',
  SCHEDULED: 'SCHEDULED',
} as const

export const STATE_LABELS: Record<ArticleState, string> = {
  [ARTICLE_STATE.PUBLISHED]: 'Published',
  [ARTICLE_STATE.DRAFT]: 'Draft',
  [ARTICLE_STATE.SCHEDULED]: 'Scheduled',
}

export const STATE_TONES: Record<ArticleState, StatusTone> = {
  [ARTICLE_STATE.PUBLISHED]: 'green',
  [ARTICLE_STATE.DRAFT]: 'orange',
  [ARTICLE_STATE.SCHEDULED]: 'blue',
}

export const TOPIC_OPTIONS: TopicOption[] = [
  { ...ALL_OPTION, topic: undefined },
  { value: 'news', label: ARTICLE_TOPIC_LABELS.NEWS, topic: ArticleTopic.NEWS },
  {
    value: 'articles',
    label: ARTICLE_TOPIC_LABELS.ARTICLES,
    topic: ArticleTopic.ARTICLES,
  },
  { value: 'tips', label: ARTICLE_TOPIC_LABELS.TIPS, topic: ArticleTopic.TIPS },
  {
    value: 'reviews',
    label: ARTICLE_TOPIC_LABELS.REVIEWS,
    topic: ArticleTopic.REVIEWS,
  },
]
