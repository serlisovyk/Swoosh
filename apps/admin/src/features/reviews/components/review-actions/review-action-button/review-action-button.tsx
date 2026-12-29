import { Button } from '@swoosh/ui'
import { useIsGuest } from '@/shared/session'
import {
  DECISION_TEXTS,
  GUEST_REASON_ID,
  REVIEW_DECISION,
} from '../../../constants'
import type { ReviewActionButtonProps } from '../../../types'

export function ReviewActionButton({
  decision,
  isSending,
  hasPendingPhoto,
  pendingNoteId,
  onPress,
}: ReviewActionButtonProps) {
  const isGuest = useIsGuest()

  const isPublish = decision === REVIEW_DECISION.PUBLISH
  const isWaiting = isPublish && hasPendingPhoto
  const waitingReason = isWaiting ? pendingNoteId : undefined

  return (
    <Button
      variant={isPublish ? 'black' : 'outline'}
      isLoading={isSending}
      disabled={isGuest || isWaiting}
      aria-describedby={isGuest ? GUEST_REASON_ID : waitingReason}
      onClick={onPress}
    >
      {DECISION_TEXTS[decision].label}
    </Button>
  )
}
