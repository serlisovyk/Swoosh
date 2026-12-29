import { useId, useState } from 'react'
import { flushSync } from 'react-dom'
import { CANCELLATION_REASON_MAX_LENGTH } from '@swoosh/shared'
import { Button, Dialog, Textarea } from '@swoosh/ui'
import { useOrderAction } from '../../../../../hooks'
import {
  isOpenOrder,
  toActionTexts,
  toActionWarning,
} from '../../../../../utils'
import { ORDER_ACTION } from '../../../../../constants'
import type { OrderActionDialogProps } from '../../../../../types'
import styles from './order-action-dialog.module.css'

export function OrderActionDialog({
  order,
  action,
  isOpen,
  onClose,
  onAnswer,
}: OrderActionDialogProps) {
  const hintId = useId()
  const { isSending, act } = useOrderAction(order)

  const [reason, setReason] = useState('')

  const { toTitle, confirmLabel } = toActionTexts(order.deliveryMethod)[action]
  const isRefundOfOpen = action === ORDER_ACTION.REFUND && isOpenOrder(order)
  const isCancellation = action === ORDER_ACTION.CANCEL || isRefundOfOpen

  function handleClose() {
    setReason('')
    onClose()
  }

  function handleCloseRequest() {
    if (!isSending) handleClose()
  }

  async function handleConfirm() {
    await act(action, reason.trim() || null)

    flushSync(handleClose)
    onAnswer()
  }

  return (
    <Dialog
      title={toTitle(order.number)}
      isOpen={isOpen}
      onClose={handleClose}
      onCloseRequest={handleCloseRequest}
    >
      <div className={styles.content}>
        <p>{toActionWarning(action, order)}</p>
        <p className={styles.final}>This can not be undone.</p>
        {isCancellation && (
          <div className={styles.reason}>
            <Textarea
              label="Reason of the cancellation"
              value={reason}
              maxLength={CANCELLATION_REASON_MAX_LENGTH}
              aria-describedby={hintId}
              onChange={(event) => setReason(event.target.value)}
            />
            <p id={hintId} className={styles.hint}>
              Optional. The buyer reads it in the letter.
            </p>
          </div>
        )}
        <div className={styles.buttons}>
          <Button variant="outline" onClick={handleCloseRequest}>
            Go back
          </Button>
          <Button isLoading={isSending} onClick={() => void handleConfirm()}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Dialog>
  )
}
