import { IconButton } from '@swoosh/ui'
import { GUEST_REASON_ID } from '../../constants'
import type { CategoryActionsProps } from '../../types'
import styles from '../../styles/row-button.module.css'

export function CategoryActions({
  category,
  isGuest,
  onEdit,
}: CategoryActionsProps) {
  return (
    <div className={styles.buttons}>
      <IconButton
        icon="pencil"
        aria-label={`Edit ${category.name}`}
        aria-describedby={isGuest ? GUEST_REASON_ID : undefined}
        className={styles.button}
        disabled={isGuest}
        onClick={() => onEdit(category)}
      />
    </div>
  )
}
