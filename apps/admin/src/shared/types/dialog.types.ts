import type { PropsWithChildren } from 'react'

export interface ConfirmDialogProps extends PropsWithChildren {
  title: string
  warning?: string
  confirmLabel: string
  isOpen: boolean
  isSending: boolean
  isUndoable?: boolean
  onClose: () => void
  onCloseRequest: () => void
  onConfirm: () => Promise<void>
}

export interface UnsavedGuardProps {
  hasUnsaved: boolean
}
