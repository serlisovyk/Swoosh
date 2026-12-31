import type {
  AdminArticlesQuery,
  ArticleTopic,
} from '@/shared/graphql/generated'
import type { FilterOption } from '@/shared/list'
import type { useArticleQuestion } from '../hooks/use-article-question'
import type { ARTICLE_ACTION, ARTICLE_STATE } from '../constants'

export type ArticleRow = AdminArticlesQuery['adminArticles']['items'][number]

export type ArticleState = (typeof ARTICLE_STATE)[keyof typeof ARTICLE_STATE]

export type ArticleAction = (typeof ARTICLE_ACTION)[keyof typeof ARTICLE_ACTION]

export type PublicationButtons = [PublicationButton, PublicationButton?]

export type ReloadArticles = () => Promise<void>

export type AskAboutArticle = (
  action: ArticleAction,
  article: ArticleRow,
) => void

export interface TopicOption extends FilterOption {
  topic: ArticleTopic | undefined
}

export interface ArticleCellProps {
  article: ArticleRow
}

export interface PublicationButton {
  action: ArticleAction
  label: string
}

export interface AskedArticle {
  action: ArticleAction
  article: ArticleRow
}

export interface ArticleQuestionText {
  toTitle: (title: string) => string
  warning?: string
  confirmLabel: string
  doneMessage: string
}

export interface ArticleColumnsParts {
  isGuest: boolean
  onAsk: AskAboutArticle
}

export interface ArticleActionsProps extends ArticleColumnsParts {
  article: ArticleRow
}

export interface ArticleQuestionProps {
  question: ReturnType<typeof useArticleQuestion>
}
