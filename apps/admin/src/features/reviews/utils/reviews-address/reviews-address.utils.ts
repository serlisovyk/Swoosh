import { findOption } from '@/shared/list'
import { PENDING_TAB, REVIEW_TABS, REVIEWS_PAGE_SIZE } from '../../constants'
import type { ReviewTab } from '../../types'

export function readReviewTab(searchParams: URLSearchParams): ReviewTab {
  return findOption(REVIEW_TABS, searchParams.get('status')) ?? PENDING_TAB
}

export function toReviewsInput({ status }: ReviewTab, page: number) {
  return { status, page, pageSize: REVIEWS_PAGE_SIZE }
}
