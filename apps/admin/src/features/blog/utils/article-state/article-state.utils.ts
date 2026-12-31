import { ARTICLE_STATE } from '../../constants'
import type { ArticleState } from '../../types'

export function toArticleState(publishedAt: string | null): ArticleState {
  if (!publishedAt) return ARTICLE_STATE.DRAFT

  const isAhead = new Date(publishedAt) > new Date()

  if (isAhead) return ARTICLE_STATE.SCHEDULED

  return ARTICLE_STATE.PUBLISHED
}
