import { useId, useRef, type ChangeEvent } from 'react'
import { Button } from '@swoosh/ui'
import { toFullMessage } from '../../../../utils'
import {
  ADD_PHOTOS_ID,
  PHOTO_ACCEPT,
  PHOTO_FILE_HINT,
  PHOTO_FILES_LABEL,
} from '../../../../constants'
import type { PhotoAddingProps } from '../../../../types'
import styles from './photo-adding.module.css'

export function PhotoAdding({ list, disabledReasonId }: PhotoAddingProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const fullId = useId()

  const { photos, subject, refusals, add } = list
  const isFull = photos.length >= subject.max
  const isDisabled = Boolean(disabledReasonId) || isFull
  const isSingle = subject.max === 1
  const hasFullNote = isFull && !isSingle
  const fullReasonId = hasFullNote ? fullId : undefined

  function handleChange({ target }: ChangeEvent<HTMLInputElement>) {
    add([...(target.files ?? [])])
    target.value = ''
  }

  return (
    <div className={styles.adding}>
      <p className={styles.hint}>
        {!isSingle && `${photos.length} of ${subject.max}. `}
        {PHOTO_FILE_HINT}
      </p>
      <Button
        id={ADD_PHOTOS_ID}
        variant="outline"
        icon="plus"
        disabled={isDisabled}
        aria-describedby={disabledReasonId ?? fullReasonId}
        onClick={() => inputRef.current?.click()}
      >
        {subject.addLabel ?? 'Add photos'}
      </Button>
      <input
        ref={inputRef}
        type="file"
        multiple={!isSingle}
        hidden
        accept={PHOTO_ACCEPT}
        aria-label={PHOTO_FILES_LABEL}
        onChange={handleChange}
      />
      {hasFullNote && (
        <p id={fullId} className={styles.hint}>
          {toFullMessage(subject)}
        </p>
      )}
      {refusals.length > 0 && (
        <ul role="alert" className={styles.refusals}>
          {refusals.map((refusal) => (
            <li key={refusal}>{refusal}</li>
          ))}
        </ul>
      )}
    </div>
  )
}
