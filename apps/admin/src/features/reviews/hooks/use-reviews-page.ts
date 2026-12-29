import { readLastPage } from '@/shared/list'
import { useAdminReviewsQuery } from '../queries'
import { toReviewsInput, toStaffCard } from '../utils'
import { REVIEWS_PAGE_SIZE } from '../constants'
import type { ReviewTab } from '../types'

export function useReviewsPage(tab: ReviewTab, page: number) {
  const { reviewsPage, isLoading, errorMessage, reload } = useAdminReviewsQuery(
    toReviewsInput(tab, page),
  )

  const reviews = reviewsPage?.items.map(toStaffCard) ?? []
  const total = reviewsPage?.total ?? 0

  const isAnswered = !isLoading && reviewsPage !== undefined
  const isEmpty = isAnswered && total === 0
  const isFirstLoad = isLoading && reviewsPage === undefined

  const lastPage = readLastPage(total, REVIEWS_PAGE_SIZE)
  const isPastLastPage = isAnswered && page > lastPage

  async function retry() {
    await reload()
  }

  return {
    reviews,
    total,
    isFirstLoad,
    isLoading,
    isEmpty,
    lastPage,
    isPastLastPage,
    errorMessage,
    reload,
    retry,
  }
}
