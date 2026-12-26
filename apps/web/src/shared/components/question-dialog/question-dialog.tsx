import { Button, Dialog } from '@swoosh/ui'
import type { QuestionDialogProps } from '../../types'
import styles from './question-dialog.module.css'

export function QuestionDialog({
  title,
  confirmLabel,
  cancelLabel,
  isOpen,
  isLoading,
  onConfirm,
  onCancel,
}: QuestionDialogProps) {
  return (
    <Dialog title={title} isOpen={isOpen} onClose={onCancel}>
      <div className={styles.actions}>
        <Button variant="outline" onClick={onCancel}>
          {cancelLabel}
        </Button>
        <Button isLoading={isLoading} onClick={() => void onConfirm()}>
          {confirmLabel}
        </Button>
      </div>
    </Dialog>
  )
}
