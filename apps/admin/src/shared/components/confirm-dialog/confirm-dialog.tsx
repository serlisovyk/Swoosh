import { Button, Dialog } from '@swoosh/ui'
import type { ConfirmDialogProps } from '../../types'
import styles from './confirm-dialog.module.css'

export function ConfirmDialog({
  title,
  warning,
  confirmLabel,
  isOpen,
  isSending,
  isUndoable = false,
  onClose,
  onCloseRequest,
  onConfirm,
  children,
}: ConfirmDialogProps) {
  return (
    <Dialog
      title={title}
      isOpen={isOpen}
      onClose={onClose}
      onCloseRequest={onCloseRequest}
    >
      <div className={styles.content}>
        {warning && <p>{warning}</p>}
        {!isUndoable && <p className={styles.final}>This can not be undone.</p>}
        {children}
        <div className={styles.buttons}>
          <Button variant="outline" onClick={onCloseRequest}>
            Go back
          </Button>
          <Button isLoading={isSending} onClick={() => void onConfirm()}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Dialog>
  )
}
