'use client'

import type { ChangeEvent, DragEvent } from 'react'
import { IMAGE_TYPE } from '@swoosh/shared'
import { visuallyHidden } from '@/shared/styles'
import { REVIEW_PHOTO_HINT } from '../../../constants'
import type { PhotoPickerProps } from '../../../types'
import { PhotoThumbnail } from './photo-thumbnail'
import styles from './photo-picker.module.css'

export function PhotoPicker({
  photos,
  refusals,
  onAdd,
  onRemove,
}: PhotoPickerProps) {
  const isEmpty = photos.length === 0

  function handleChange({ target }: ChangeEvent<HTMLInputElement>) {
    onAdd([...(target.files ?? [])])
    target.value = ''
  }

  function handleDrop(event: DragEvent) {
    event.preventDefault()
    onAdd([...event.dataTransfer.files])
  }

  return (
    <div className={styles.picker}>
      <div
        className={styles.area}
        onDragOver={(event) => event.preventDefault()}
        onDrop={handleDrop}
      >
        <label className={styles.zone}>
          <input
            type="file"
            multiple
            accept={Object.values(IMAGE_TYPE).join()}
            className={visuallyHidden.hidden}
            onChange={handleChange}
          />
          <span className={isEmpty ? styles.title : visuallyHidden.hidden}>
            Click to upload
          </span>
          <span className={isEmpty ? styles.hint : visuallyHidden.hidden}>
            {REVIEW_PHOTO_HINT}
          </span>
        </label>
        {!isEmpty && (
          <ul className={styles.photos} aria-label="Chosen photos">
            {photos.map((photo) => (
              <li key={photo.key} className={styles.photo}>
                <PhotoThumbnail photo={photo} onRemove={onRemove} />
              </li>
            ))}
          </ul>
        )}
      </div>
      {refusals.length > 0 && (
        <ul className={styles.refusals} role="alert">
          {refusals.map((refusal) => (
            <li key={refusal}>{refusal}</li>
          ))}
        </ul>
      )}
    </div>
  )
}
