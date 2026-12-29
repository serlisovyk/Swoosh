import { Button } from '@swoosh/ui'
import { DECISION_TEXTS, REVIEW_DECISION } from '../../../constants'
import type { ReviewActionButtonProps } from '../../../types'

export function ReviewActionButton({
  decision,
  isSending,
  hasPendingPhoto,
  pendingNoteId,
  onPress,
}: ReviewActionButtonProps) {
  const isPublish = decision === REVIEW_DECISION.PUBLISH
  const isWaiting = isPublish && hasPendingPhoto
  const waitingReason = isWaiting ? pendingNoteId : undefined

  return (
    <Button
      variant={isPublish ? 'black' : 'outline'}
      isLoading={isSending}
      disabled={isWaiting}
      aria-describedby={waitingReason}
      onClick={onPress}
    >
      {DECISION_TEXTS[decision].label}
    </Button>
  )
}
