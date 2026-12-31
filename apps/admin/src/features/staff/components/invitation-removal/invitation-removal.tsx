import { ConfirmDialog } from '@/shared/components'
import type { InvitationRemovalProps } from '../../types'

export function InvitationRemoval({ removal }: InvitationRemovalProps) {
  const { isOpen, invitation, isCancelling, dismiss, close, remove } = removal

  return (
    <ConfirmDialog
      title={`Cancel the invitation of ${invitation?.name ?? ''}?`}
      warning="The link in the letter stops working."
      confirmLabel="Cancel invitation"
      isOpen={isOpen}
      isSending={isCancelling}
      isUndoable
      onClose={close}
      onCloseRequest={dismiss}
      onConfirm={remove}
    />
  )
}
