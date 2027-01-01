import { useId } from 'react'
import { Button } from '@swoosh/ui'
import { GUEST_REASON_ID, LAST_OPEN_SHOP_REASON } from '../../constants'
import type { ShopActionsProps } from '../../types'
import styles from './shop-actions.module.css'

export function ShopActions({
  shop,
  isGuest,
  isOnlyOpen,
  onEdit,
  onClose,
  onReopen,
}: ShopActionsProps) {
  const reasonId = useId()

  const { name, isOpen } = shop

  const isKept = isOnlyOpen && !isGuest
  const guestReasonId = isGuest ? GUEST_REASON_ID : undefined
  const keptReasonId = isKept ? reasonId : undefined

  function handleToggle() {
    if (isOpen) onClose(shop)
    else void onReopen(shop)
  }

  return (
    <div className={styles.actions}>
      <Button
        variant="outline"
        aria-label={`Edit ${name}`}
        aria-describedby={guestReasonId}
        className={styles.button}
        disabled={isGuest}
        onClick={() => onEdit(shop)}
      >
        Edit
      </Button>
      <Button
        variant="outline"
        aria-label={isOpen ? `Close ${name}` : `Open again ${name}`}
        aria-describedby={guestReasonId ?? keptReasonId}
        className={styles.button}
        disabled={isGuest || isKept}
        onClick={handleToggle}
      >
        {isOpen ? 'Close' : 'Open again'}
      </Button>
      {isKept && (
        <p id={reasonId} className={styles.reason}>
          {LAST_OPEN_SHOP_REASON}
        </p>
      )}
    </div>
  )
}
