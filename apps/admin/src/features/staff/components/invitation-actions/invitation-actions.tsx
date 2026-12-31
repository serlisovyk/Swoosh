import { Button } from '@swoosh/ui'
import { toCancelButtonId } from '../../utils/row-focus'
import type { InvitationActionsProps } from '../../types'
import styles from './invitation-actions.module.css'

export function InvitationActions({
  invitation,
  onResend,
  onCancel,
}: InvitationActionsProps) {
  const { id, name } = invitation

  return (
    <div className={styles.actions}>
      <Button
        variant="outline"
        aria-label={`Send again to ${name}`}
        className={styles.button}
        onClick={() => void onResend(invitation)}
      >
        Send again
      </Button>
      <Button
        id={toCancelButtonId(id)}
        variant="outline"
        aria-label={`Cancel the invitation of ${name}`}
        className={styles.button}
        onClick={() => onCancel(invitation)}
      >
        Cancel
      </Button>
    </div>
  )
}
