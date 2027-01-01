import { Button } from '@swoosh/ui'
import { GUEST_REASON_ID } from '../../constants'
import type { ShopActionsProps } from '../../types'
import styles from './shop-actions.module.css'

export function ShopActions({ shop, isGuest, onEdit }: ShopActionsProps) {
  return (
    <div className={styles.actions}>
      <Button
        variant="outline"
        aria-label={`Edit ${shop.name}`}
        aria-describedby={isGuest ? GUEST_REASON_ID : undefined}
        className={styles.button}
        disabled={isGuest}
        onClick={() => onEdit(shop)}
      >
        Edit
      </Button>
    </div>
  )
}
