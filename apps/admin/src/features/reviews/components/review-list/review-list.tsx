import { Navigate } from 'react-router'
import { LoadFailure } from '@swoosh/ui'
import { LinkTabs, ListFooter } from '@/shared/list'
import { useIsGuest } from '@/shared/session'
import {
  useChangedReview,
  useGoneReviewFocus,
  useReviewsAddress,
  useReviewsPage,
} from '../../hooks'
import { toReviewTabs } from '../../utils'
import { GUEST_REASON_ID, REVIEWS_PAGE_SIZE } from '../../constants'
import { ReviewCard } from '../review-card'
import { ReviewSkeleton } from '../review-skeleton'
import styles from './review-list.module.css'

export function ReviewList() {
  const isGuest = useIsGuest()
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
    reload,
    retry,
  } = useReviewsPage(tab, page, isGuest)

  const { changedId, focusChanged, showChanged, forgetChanged } =
    useChangedReview(reload)
  const { listRef, focusAfterGone } = useGoneReviewFocus()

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
        {isGuest && (
          <p id={GUEST_REASON_ID}>A guest can not change a review.</p>
        )}
        {isEmpty && <p>{tab.emptyMessage}</p>}
        {reviews.map((review) => (
          <ReviewCard
            key={review.id}
            review={review}
            isChanged={review.id === changedId}
            changedRef={focusChanged}
            reload={reload}
            onSend={() => forgetChanged(review.id)}
            onGone={focusAfterGone}
            onChanged={() => showChanged(review.id)}
          />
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
