import { Button } from '@swoosh/ui'
import { DECISION_TEXTS, REVIEW_DECISION } from '../../../constants'
import type { ReviewActionButtonProps } from '../../../types'

export function ReviewActionButton({
  decision,
  isSending,
  onPress,
}: ReviewActionButtonProps) {
  const isPublish = decision === REVIEW_DECISION.PUBLISH

  return (
    <Button
      variant={isPublish ? 'black' : 'outline'}
      isLoading={isSending}
      onClick={onPress}
    >
      {DECISION_TEXTS[decision].label}
    </Button>
  )
}
