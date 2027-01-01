import { Button } from '@swoosh/ui'
import { toDeleteButtonId } from '../../utils/row-focus'
import type { SubscriberActionsProps } from '../../types'

export function SubscriberActions({
  subscriber,
  onDelete,
}: SubscriberActionsProps) {
  const { id, email } = subscriber

  return (
    <Button
      id={toDeleteButtonId(id)}
      variant="outline"
      aria-label={`Delete ${email}`}
      onClick={() => onDelete(subscriber)}
    >
      Delete
    </Button>
  )
}
