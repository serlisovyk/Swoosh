import { PHOTO_ALT_MAX_LENGTH } from '@swoosh/shared'
import { Badge, Input } from '@swoosh/ui'
import { Thumbnail } from '@/shared/components'
import type { PhotoLineProps } from '../../../../types'
import { PhotoActions } from './photo-actions'
import { PhotoStatusLine } from './photo-status-line'
import styles from './photo-line.module.css'

export function PhotoLine({
  name,
  onRetry,
  onAltChange,
  ...actions
}: PhotoLineProps) {
  const { photo, place, isSortable, disabledReasonId } = actions
  const { key, alt, url, problem } = photo
  const isDisabled = Boolean(disabledReasonId)

  return (
    <li className={styles.line}>
      <Thumbnail url={url} className={styles.picture} />
      <div className={styles.text}>
        {isSortable && place === 1 && <Badge variant="black">Main</Badge>}
        <Input
          label="Description"
          aria-label={`Description of photo ${place}`}
          className={styles.description}
          value={alt}
          maxLength={PHOTO_ALT_MAX_LENGTH}
          required
          disabled={isDisabled}
          error={problem}
          onChange={(event) => onAltChange(key, event.target.value)}
        />
        <PhotoStatusLine
          photo={photo}
          name={name}
          isDisabled={isDisabled}
          onRetry={onRetry}
        />
      </div>
      <div className={styles.actions}>
        <PhotoActions {...actions} />
      </div>
    </li>
  )
}
