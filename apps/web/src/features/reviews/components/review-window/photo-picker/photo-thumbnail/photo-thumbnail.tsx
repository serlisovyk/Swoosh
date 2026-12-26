import { IconButton } from '@swoosh/ui'
import type { PhotoThumbnailProps } from '../../../../types'
import { FilePicture } from './file-picture'
import { StoredPicture } from './stored-picture'
import styles from './photo-thumbnail.module.css'

export function PhotoThumbnail({ photo, onRemove }: PhotoThumbnailProps) {
  const { key, name, file, sizes, failure } = photo

  return (
    <div className={styles.thumbnail}>
      <div className={styles.picture}>
        {file ? (
          <FilePicture file={file} alt={name} />
        ) : (
          <StoredPicture sizes={sizes} alt={name} />
        )}
      </div>
      <IconButton
        icon="x"
        aria-label={`Remove ${name}`}
        className={styles.remove}
        onClick={() => onRemove(key)}
      />
      {failure && (
        <p className={styles.failure} role="alert">
          {failure}
        </p>
      )}
    </div>
  )
}
