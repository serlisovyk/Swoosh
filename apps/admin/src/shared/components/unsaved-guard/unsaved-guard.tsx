import { useUnsavedGuard } from '../../hooks'
import { LEAVE_QUESTION } from '../../unsaved-work'
import type { UnsavedGuardProps } from '../../types'
import { ConfirmDialog } from '../confirm-dialog'

export function UnsavedGuard({ hasUnsaved }: UnsavedGuardProps) {
  const { isAsking, leave, stay } = useUnsavedGuard(hasUnsaved)

  return (
    <ConfirmDialog
      {...LEAVE_QUESTION}
      isOpen={isAsking}
      isSending={false}
      onClose={stay}
      onCloseRequest={stay}
      onConfirm={async () => leave()}
    />
  )
}
