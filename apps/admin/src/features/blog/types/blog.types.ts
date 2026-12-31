import type {
  AdminArticlesQuery,
  ArticleTopic,
} from '@/shared/graphql/generated'
import type { FilterOption } from '@/shared/list'
import type { ARTICLE_STATE } from '../constants'

export type ArticleRow = AdminArticlesQuery['adminArticles']['items'][number]

export type ArticleState = (typeof ARTICLE_STATE)[keyof typeof ARTICLE_STATE]

export interface TopicOption extends FilterOption {
  topic: ArticleTopic | undefined
}

export interface ArticleCellProps {
  article: ArticleRow
}
