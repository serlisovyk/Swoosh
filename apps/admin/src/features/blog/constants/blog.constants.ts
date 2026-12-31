import { ARTICLE_TOPIC_LABELS } from '@swoosh/shared'
import { ArticleTopic } from '@/shared/graphql/generated'
import { ALL_OPTION } from '@/shared/list'
import type { StatusTone } from '@/shared/types'
import type {
  ArticleQuestionText,
  ArticleAction,
  ArticleState,
  PublicationButtons,
  TopicOption,
} from '../types'

export const GONE_MESSAGE = 'The article was already deleted'

export const GUEST_REASON_ID = 'guest-article-reason'

export const RESULTS_ID = 'article-results'

export const TOPIC_PARAMETER = 'topic'

export const ARTICLES_PAGE_SIZE = 20

export const NO_ARTICLE_FILTERS = { [TOPIC_PARAMETER]: '' }

export const ARTICLE_STATE = {
  PUBLISHED: 'PUBLISHED',
  DRAFT: 'DRAFT',
  SCHEDULED: 'SCHEDULED',
} as const

export const ARTICLE_ACTION = {
  PUBLISH: 'PUBLISH',
  WITHDRAW: 'WITHDRAW',
  DELETE: 'DELETE',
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

export const PUBLICATION_BUTTONS: Record<ArticleState, PublicationButtons> = {
  [ARTICLE_STATE.PUBLISHED]: [
    { action: ARTICLE_ACTION.WITHDRAW, label: 'Withdraw' },
  ],
  [ARTICLE_STATE.DRAFT]: [{ action: ARTICLE_ACTION.PUBLISH, label: 'Publish' }],
  [ARTICLE_STATE.SCHEDULED]: [
    { action: ARTICLE_ACTION.PUBLISH, label: 'Publish now' },
    { action: ARTICLE_ACTION.WITHDRAW, label: 'Withdraw' },
  ],
}

export const ARTICLE_QUESTIONS: Record<ArticleAction, ArticleQuestionText> = {
  [ARTICLE_ACTION.PUBLISH]: {
    toTitle: (title) => `Publish “${title}”?`,
    warning: 'Everyone will see it on the site.',
    confirmLabel: 'Publish',
    doneMessage: 'Article published',
  },
  [ARTICLE_ACTION.WITHDRAW]: {
    toTitle: (title) => `Take “${title}” off the site?`,
    warning: 'It becomes a draft. Published again, it gets a new date.',
    confirmLabel: 'Withdraw',
    doneMessage: 'Article withdrawn',
  },
  [ARTICLE_ACTION.DELETE]: {
    toTitle: (title) => `Delete “${title}” with its photos?`,
    confirmLabel: 'Delete',
    doneMessage: 'Article deleted',
  },
}
