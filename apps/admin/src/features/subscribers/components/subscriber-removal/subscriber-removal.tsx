import { ConfirmDialog } from '@/shared/components'
import { REMOVAL_WARNING } from '../../constants'
import type { SubscriberRemovalProps } from '../../types'

export function SubscriberRemoval({ removal }: SubscriberRemovalProps) {
  const { isOpen, subscriber, isDeleting, cancel, close, remove } = removal

  return (
    <ConfirmDialog
      title={`Delete ${subscriber?.email ?? ''}?`}
      warning={REMOVAL_WARNING}
      confirmLabel="Delete"
      isOpen={isOpen}
      isSending={isDeleting}
      isUndoable
      onClose={close}
      onCloseRequest={cancel}
      onConfirm={remove}
    />
  )
}
