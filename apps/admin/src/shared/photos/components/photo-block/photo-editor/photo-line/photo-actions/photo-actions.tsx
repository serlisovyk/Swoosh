import { Button, IconButton } from '@swoosh/ui'
import { MOVE_BUTTONS, MOVE_DIRECTION } from '@/shared/constants'
import { toMoveButtonId } from '@/shared/utils'
import { toRemoveButtonId } from '../../../../../utils'
import type { PhotoActionsProps } from '../../../../../types'
import styles from './photo-actions.module.css'
import rowButtonStyles from '@/shared/styles/row-button.module.css'

export function PhotoActions({
  photo,
  place,
  count,
  isSortable,
  disabledReasonId,
  onMove,
  onMakeMain,
  onRemove,
}: PhotoActionsProps) {
  const isDisabled = Boolean(disabledReasonId)
  const isFirst = place === 1
  const isLast = place === count

  return (
    <div className={styles.actions}>
      {isSortable && (
        <Button
          variant="outline"
          className={styles.main}
          disabled={isDisabled || isFirst}
          aria-label={`Make main, photo ${place}`}
          aria-describedby={disabledReasonId}
          onClick={() => onMakeMain(photo)}
        >
          Make main
        </Button>
      )}
      <div className={rowButtonStyles.buttons}>
        {isSortable &&
          MOVE_BUTTONS.map(({ direction, icon, word }) => (
            <IconButton
              key={direction}
              id={toMoveButtonId(photo.key, direction)}
              icon={icon}
              aria-label={`Move photo ${place} ${word}`}
              className={rowButtonStyles.button}
              disabled={
                isDisabled ||
                (direction === MOVE_DIRECTION.UP ? isFirst : isLast)
              }
              aria-describedby={disabledReasonId}
              onClick={() => onMove(photo, direction)}
            />
          ))}
        <IconButton
          id={toRemoveButtonId(photo.key)}
          icon="trash"
          aria-label={`Remove photo ${place}`}
          className={rowButtonStyles.button}
          disabled={isDisabled}
          aria-describedby={disabledReasonId}
          onClick={() => onRemove(photo)}
        />
      </div>
    </div>
  )
}
