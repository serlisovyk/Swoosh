import { Button } from '@swoosh/ui'
import { toStatusText } from '../../../../../utils'
import { PHOTO_STATUS } from '../../../../../constants'
import type { PhotoStatusLineProps } from '../../../../../types'
import styles from './photo-status-line.module.css'

export function PhotoStatusLine({
  photo,
  name,
  isDisabled,
  onRetry,
}: PhotoStatusLineProps) {
  const { key, status, failure } = photo

  if (status === PHOTO_STATUS.NOT_SENT) {
    return (
      <div className={styles.failure}>
        <p>{failure}</p>
        <Button
          variant="outline"
          disabled={isDisabled}
          onClick={() => onRetry(key)}
        >
          Try again
        </Button>
      </div>
    )
  }

  const text = toStatusText(status, name)

  if (!text) return

  return <p className={styles.status}>{text}</p>
}
