import { IconButton } from '@swoosh/ui'
import { toDeleteButtonId } from '../../utils/row-focus'
import { GUEST_REASON_ID } from '../../constants'
import type { CategoryActionsProps } from '../../types'
import styles from '@/shared/styles/row-button.module.css'

export function CategoryActions({
  category,
  isGuest,
  onEdit,
  onDelete,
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
      <IconButton
        id={toDeleteButtonId(category.id)}
        icon="trash"
        aria-label={`Delete ${category.name}`}
        aria-describedby={isGuest ? GUEST_REASON_ID : undefined}
        className={styles.button}
        disabled={isGuest}
        onClick={() => onDelete(category)}
      />
    </div>
  )
}
