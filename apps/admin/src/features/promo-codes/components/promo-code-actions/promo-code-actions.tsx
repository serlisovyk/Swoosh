import { IconButton } from '@swoosh/ui'
import { isStaffPromoCode } from '../../utils/is-staff-promo-code'
import { GUEST_REASON_ID } from '../../constants'
import type { PromoCodeActionsProps } from '../../types'
import styles from '@/shared/styles/row-button.module.css'

export function PromoCodeActions({
  promoCode,
  isGuest,
  onEdit,
}: PromoCodeActionsProps) {
  const isStaff = isStaffPromoCode(promoCode)
  const name = isStaff ? promoCode.code : 'promo code'

  function handleEdit() {
    if (isStaff) onEdit(promoCode)
  }

  return (
    <div className={styles.buttons}>
      <IconButton
        icon="pencil"
        aria-label={`Edit ${name}`}
        aria-describedby={isGuest ? GUEST_REASON_ID : undefined}
        className={styles.button}
        disabled={isGuest}
        onClick={handleEdit}
      />
    </div>
  )
}
