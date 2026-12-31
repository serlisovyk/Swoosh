import { readLastPage } from '@/shared/list'
import { useAdminArticlesQuery } from '../queries'
import { toArticlesInput } from '../utils'
import { ARTICLES_PAGE_SIZE } from '../constants'

export function useBlogPage(topic: string, page: number) {
  const { articlesPage, isLoading, errorMessage, reload } =
    useAdminArticlesQuery(toArticlesInput(topic, page))

  const rows = articlesPage?.items ?? []
  const total = articlesPage?.total ?? 0

  const isAnswered = !isLoading && articlesPage !== undefined
  const isEmpty = isAnswered && total === 0

  const lastPage = readLastPage(total, ARTICLES_PAGE_SIZE)
  const isPastLastPage = isAnswered && page > lastPage

  return {
    rows,
    total,
    isLoading,
    isEmpty,
    lastPage,
    isPastLastPage,
    errorMessage,
    reload,
  }
}
