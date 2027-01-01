import { PhotoState } from '@/shared/graphql/generated'
import { useReviewDecision } from '../../hooks'
import { DECISIONS_BY_STATUS } from '../../constants'
import type { ReviewActionsProps } from '../../types'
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
  const { sentDecision, pressDecision } = useReviewDecision(review, {
    reload,
    onSend,
    onGone,
    onChanged,
  })

  const hasPendingPhoto = review.photos.some(
    (photo) => photo.state === PhotoState.PENDING,
  )

  return (
    <div className={styles.actions}>
      {DECISIONS_BY_STATUS[review.status].map((decision) => (
        <ReviewActionButton
          key={decision}
          decision={decision}
          isSending={decision === sentDecision}
          hasPendingPhoto={hasPendingPhoto}
          pendingNoteId={pendingNoteId}
          onPress={(event) => void pressDecision(event, decision)}
        />
      ))}
    </div>
  )
}
