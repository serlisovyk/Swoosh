import { IconButton } from '@swoosh/ui'
import { toMoveButtonId } from '../../utils/move-focus'
import { GUEST_REASON_ID, MOVE_BUTTONS, MOVE_DIRECTION } from '../../constants'
import type { CategoryOrderProps } from '../../types'
import styles from '../../styles/row-button.module.css'

export function CategoryOrder({
  category,
  isFirst,
  isLast,
  isGuest,
  isMoving,
  onMove,
}: CategoryOrderProps) {
  const { id, name } = category

  return (
    <div className={styles.buttons}>
      {MOVE_BUTTONS.map(({ direction, icon, word }) => (
        <IconButton
          key={direction}
          id={toMoveButtonId(id, direction)}
          icon={icon}
          aria-label={`Move ${name} ${word}`}
          className={styles.button}
          disabled={
            isGuest || (direction === MOVE_DIRECTION.UP ? isFirst : isLast)
          }
          aria-disabled={isMoving || undefined}
          aria-describedby={isGuest ? GUEST_REASON_ID : undefined}
          onClick={() => void onMove(category, direction)}
        />
      ))}
    </div>
  )
}
