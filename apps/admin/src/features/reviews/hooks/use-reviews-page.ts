import { readLastPage } from '@/shared/list'
import { useAdminReviewsQuery, useGuestReviewsQuery } from '../queries'
import { toGuestCard, toReviewsInput, toStaffCard } from '../utils'
import { REVIEWS_PAGE_SIZE } from '../constants'
import type { ReviewTab } from '../types'

export function useReviewsPage(tab: ReviewTab, page: number, isGuest: boolean) {
  const input = toReviewsInput(tab, page)

  const staffReviews = useAdminReviewsQuery(input, !isGuest)
  const guestReviews = useGuestReviewsQuery(input, isGuest)

  const { isLoading, errorMessage, reload } = isGuest
    ? guestReviews
    : staffReviews
  const reviewsPage = isGuest
    ? guestReviews.reviewsPage
    : staffReviews.reviewsPage

  const staffCards = staffReviews.reviewsPage?.items.map(toStaffCard)
  const guestCards = guestReviews.reviewsPage?.items.map(toGuestCard)
  const reviews = staffCards ?? guestCards ?? []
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
