import { ConfirmDialog } from '@/shared/components'
import { CLOSING_WARNING, LAST_OPEN_SHOP_REASON } from '../../constants'
import type { ShopClosingProps } from '../../types'

export function ShopClosing({ closing }: ShopClosingProps) {
  const { isOpen, shop, isLastOpen, isSending, dismiss, close, confirm } =
    closing

  return (
    <ConfirmDialog
      title={`Close ${shop?.name ?? ''}?`}
      warning={CLOSING_WARNING}
      confirmLabel="Close shop"
      isOpen={isOpen}
      isSending={isSending}
      isUndoable
      onClose={close}
      onCloseRequest={dismiss}
      onConfirm={confirm}
    >
      {isLastOpen && <p role="alert">{LAST_OPEN_SHOP_REASON}</p>}
    </ConfirmDialog>
  )
}
