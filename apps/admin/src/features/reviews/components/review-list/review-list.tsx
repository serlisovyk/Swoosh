import { useRef } from 'react'
import { Navigate } from 'react-router'
import { LoadFailure } from '@swoosh/ui'
import { LinkTabs, ListFooter } from '@/shared/list'
import { useReviewsAddress, useReviewsPage } from '../../hooks'
import { toReviewTabs } from '../../utils'
import { REVIEWS_PAGE_SIZE } from '../../constants'
import { ReviewCard } from '../review-card'
import { ReviewSkeleton } from '../review-skeleton'
import styles from './review-list.module.css'

export function ReviewList() {
  const listRef = useRef<HTMLElement>(null)
  const { tab, page, getHref, getPageHref } = useReviewsAddress()

  const {
    reviews,
    total,
    isFirstLoad,
    isLoading,
    isEmpty,
    lastPage,
    isPastLastPage,
    errorMessage,
    retry,
  } = useReviewsPage(tab, page)

  async function handleRetry() {
    listRef.current?.focus()
    await retry()
  }

  return (
    <div className={styles.list}>
      <LinkTabs aria-label="Status" tabs={toReviewTabs(tab, getHref)} />
      <section
        ref={listRef}
        aria-label="Results"
        tabIndex={-1}
        className={styles.results}
      >
        {errorMessage && (
          <LoadFailure message={errorMessage} onRetry={handleRetry} />
        )}
        {isFirstLoad && <ReviewSkeleton />}
        {isEmpty && <p>{tab.emptyMessage}</p>}
        {reviews.map((review) => (
          <ReviewCard key={review.id} review={review} />
        ))}
      </section>
      <ListFooter
        page={page}
        pageSize={REVIEWS_PAGE_SIZE}
        shownCount={isLoading ? 0 : reviews.length}
        total={total}
        getPageHref={getPageHref}
      />
      {isPastLastPage && <Navigate to={getPageHref(lastPage)} replace />}
    </div>
  )
}
