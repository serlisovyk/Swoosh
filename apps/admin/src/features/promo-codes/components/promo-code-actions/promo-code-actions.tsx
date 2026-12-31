import { Button, IconButton } from '@swoosh/ui'
import { isStaffPromoCode } from '../../utils/is-staff-promo-code'
import { GUEST_REASON_ID } from '../../constants'
import type { PromoCodeActionsProps } from '../../types'
import styles from './promo-code-actions.module.css'
import rowStyles from '@/shared/styles/row-button.module.css'

export function PromoCodeActions({
  promoCode,
  isGuest,
  onEdit,
  onToggle,
}: PromoCodeActionsProps) {
  const isStaff = isStaffPromoCode(promoCode)
  const name = isStaff ? promoCode.code : 'promo code'
  const switchLabel = promoCode.isActive ? 'Switch off' : 'Switch on'
  const describedBy = isGuest ? GUEST_REASON_ID : undefined

  function handleEdit() {
    if (isStaff) onEdit(promoCode)
  }

  function handleToggle() {
    if (isStaff) void onToggle(promoCode)
  }

  return (
    <div className={styles.actions}>
      <Button
        variant="outline"
        aria-label={`${switchLabel} ${name}`}
        aria-describedby={describedBy}
        className={styles.switch}
        disabled={isGuest}
        onClick={handleToggle}
      >
        {switchLabel}
      </Button>
      <IconButton
        icon="pencil"
        aria-label={`Edit ${name}`}
        aria-describedby={describedBy}
        className={rowStyles.button}
        disabled={isGuest}
        onClick={handleEdit}
      />
    </div>
  )
}
