import {
  ARTICLE_SAVED_MESSAGE,
  ARTICLE_STATE,
  DRAFT_SAVED_MESSAGE,
  PUBLISHED_MESSAGE,
} from '../../constants'
import type { ArticleDetails } from '../../types'
import { toArticleState } from '../article-state'

export function toDoneMessage(
  { publishedAt }: ArticleDetails,
  isPublishing: boolean,
) {
  if (isPublishing) return PUBLISHED_MESSAGE

  const isDraft = toArticleState(publishedAt) === ARTICLE_STATE.DRAFT

  if (isDraft) return DRAFT_SAVED_MESSAGE

  return ARTICLE_SAVED_MESSAGE
}
