'use client'

import { useRef, useState } from 'react'
import { Pagination, Select } from '@swoosh/ui'
import { LoadFailure } from '@/shared/components'
import { useReviewsQuery } from '../../queries'
import {
  FIRST_REVIEWS_REQUEST,
  REVIEW_SORT_OPTIONS,
  REVIEWS_PAGE_SIZE,
} from '../../constants'
import type { ReviewListProps } from '../../types'
import { ReviewCard } from '../review-card'
import styles from './review-list.module.css'

export function ReviewList({ productId, firstPage }: ReviewListProps) {
  const [request, setRequest] = useState(FIRST_REVIEWS_REQUEST)

  const topRef = useRef<HTMLDivElement>(null)

  const isReadOnServer = request === FIRST_REVIEWS_REQUEST

  const { reviewsPage, isLoading, errorMessage, retry } = useReviewsQuery(
    { productId, ...request, pageSize: REVIEWS_PAGE_SIZE },
    isReadOnServer,
  )

  const shownPage = reviewsPage ?? firstPage
  const totalPages = Math.ceil(shownPage.total / REVIEWS_PAGE_SIZE)

  function handleSortChange(value: string) {
    const option = REVIEW_SORT_OPTIONS.find(
      (offered) => offered.value === value,
    )

    if (option) setRequest({ page: 1, sort: option.value })
  }

  function handlePageChange(page: number) {
    setRequest({ ...request, page })

    topRef.current?.scrollIntoView({ block: 'start' })
    topRef.current?.focus({ preventScroll: true })
  }

  if (shownPage.total === 0) {
    return <p className={styles.empty}>No reviews yet</p>
  }

  return (
    <div ref={topRef} className={styles.reviews} tabIndex={-1}>
      <Select
        label="Sort:"
        isLabelInline
        variant="plain"
        options={REVIEW_SORT_OPTIONS}
        value={request.sort}
        onValueChange={handleSortChange}
      />
      {errorMessage ? (
        <LoadFailure message={errorMessage} onRetry={retry} />
      ) : (
        <>
          <ul
            className={styles.list}
            aria-label="Reviews"
            aria-busy={isLoading}
          >
            {shownPage.items.map((review) => (
              <li key={review.id} className={styles.item}>
                <ReviewCard review={review} />
              </li>
            ))}
          </ul>
          <Pagination
            currentPage={request.page}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </>
      )}
    </div>
  )
}
