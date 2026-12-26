export interface QuestionDialogProps {
  title: string
  confirmLabel: string
  cancelLabel: string
  isOpen: boolean
  isLoading?: boolean
  onConfirm: () => void | Promise<void>
  onCancel: () => void
}
