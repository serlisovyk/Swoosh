import { ConfirmDialog } from '@/shared/components'
import { IN_USE_MESSAGE } from '../../constants'
import type { CategoryRemovalProps } from '../../types'

export function CategoryRemoval({ removal }: CategoryRemovalProps) {
  const { isOpen, category, isInUse, isDeleting, cancel, close, remove } =
    removal

  return (
    <ConfirmDialog
      title={`Delete ${category?.name ?? ''}?`}
      warning="It leaves the menu of the site."
      confirmLabel="Delete"
      isOpen={isOpen}
      isSending={isDeleting}
      onClose={close}
      onCloseRequest={cancel}
      onConfirm={remove}
    >
      {isInUse && <p role="alert">{IN_USE_MESSAGE}</p>}
    </ConfirmDialog>
  )
}
