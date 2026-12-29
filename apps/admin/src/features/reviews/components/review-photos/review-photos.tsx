import type { MouseEvent } from 'react'
import { Button } from '@swoosh/ui'
import { PhotoState } from '@/shared/graphql/generated'
import type { ReviewPhotosProps } from '../../types'
import { ReviewPhoto } from './review-photo'
import styles from './review-photos.module.css'

export function ReviewPhotos({
  photos,
  author,
  pendingNoteId,
  onReload,
}: ReviewPhotosProps) {
  const hasPending = photos.some(({ state }) => state === PhotoState.PENDING)
  const hasFailed = photos.some(({ state }) => state === PhotoState.FAILED)

  async function handleCheck(event: MouseEvent<HTMLButtonElement>) {
    event.currentTarget.closest('article')?.focus()
    await onReload()
  }

  return (
    <div className={styles.photos}>
      <ul className={styles.list}>
        {photos.map((photo, index) => (
          <li key={photo.id}>
            <ReviewPhoto
              photo={photo}
              number={index + 1}
              author={author}
              onReload={onReload}
            />
          </li>
        ))}
      </ul>
      {hasPending && (
        <div className={styles.note}>
          <p id={pendingNoteId}>
            A photo is still processed. Publishing waits for it.
          </p>
          <Button
            variant="outline"
            onClick={(event) => void handleCheck(event)}
          >
            Check again
          </Button>
        </div>
      )}
      {hasFailed && <p>The shop does not show a photo that failed.</p>}
    </div>
  )
}
