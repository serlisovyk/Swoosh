import type { MouseEvent } from 'react'
import { PhotoState } from '@/shared/graphql/generated'
import { useReviewDecision } from '../../hooks'
import { DECISION_OUTCOME, DECISIONS_BY_STATUS } from '../../constants'
import type { ReviewActionsProps, ReviewDecision } from '../../types'
import { ReviewActionButton } from './review-action-button'
import styles from './review-actions.module.css'

export function ReviewActions({
  review,
  pendingNoteId,
  reload,
  onSend,
  onGone,
  onChanged,
}: ReviewActionsProps) {
  const { sentDecision, decide } = useReviewDecision(review, reload)

  const hasPendingPhoto = review.photos.some(
    (photo) => photo.state === PhotoState.PENDING,
  )

  async function handlePress(
    event: MouseEvent<HTMLButtonElement>,
    decision: ReviewDecision,
  ) {
    const card = event.currentTarget.closest('article')
    const neighbour = card?.nextElementSibling ?? card?.previousElementSibling

    onSend()

    const outcome = await decide(decision)

    const isDecided = outcome === DECISION_OUTCOME.DECIDED
    const isDeleted = outcome === DECISION_OUTCOME.FAILED && !card?.isConnected
    const isChanged = outcome === DECISION_OUTCOME.CHANGED

    if (isDecided || isDeleted) onGone(neighbour)
    if (isChanged && card?.isConnected) await onChanged()
  }

  return (
    <div className={styles.actions}>
      {DECISIONS_BY_STATUS[review.status].map((decision) => (
        <ReviewActionButton
          key={decision}
          decision={decision}
          isSending={decision === sentDecision}
          hasPendingPhoto={hasPendingPhoto}
          pendingNoteId={pendingNoteId}
          onPress={(event) => void handlePress(event, decision)}
        />
      ))}
    </div>
  )
}
