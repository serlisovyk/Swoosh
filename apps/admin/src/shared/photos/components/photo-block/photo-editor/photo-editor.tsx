import type { DragEvent } from 'react'
import { usePhotoOrder } from '../../../hooks'
import { hasFiles, ignoreFileDrop } from '../../../utils'
import type { PhotoEditorProps } from '../../../types'
import { PhotoAdding } from './photo-adding'
import { PhotoLine } from './photo-line'
import styles from './photo-editor.module.css'

export function PhotoEditor({ list, disabledReasonId }: PhotoEditorProps) {
  const { photos, subject, add, changeAlt } = list
  const order = usePhotoOrder(list)

  function handleDrop(event: DragEvent) {
    if (!hasFiles(event.dataTransfer)) return

    event.preventDefault()

    if (!disabledReasonId) add([...event.dataTransfer.files])
  }

  return (
    <div
      className={styles.editor}
      onDragOver={({ nativeEvent }) => ignoreFileDrop(nativeEvent)}
      onDrop={handleDrop}
    >
      <PhotoAdding list={list} disabledReasonId={disabledReasonId} />
      {photos.length > 0 && (
        <ol aria-label="Photos" className={styles.list}>
          {photos.map((photo, index) => (
            <PhotoLine
              key={photo.key}
              photo={photo}
              place={index + 1}
              count={photos.length}
              name={subject.name}
              isSortable={subject.max > 1}
              disabledReasonId={disabledReasonId}
              onMove={order.handleMove}
              onMakeMain={order.handleMakeMain}
              onRemove={order.handleRemove}
              onRetry={order.handleRetry}
              onAltChange={changeAlt}
            />
          ))}
        </ol>
      )}
      <p aria-live="polite" className={styles.announcement}>
        {order.announcement}
      </p>
    </div>
  )
}
