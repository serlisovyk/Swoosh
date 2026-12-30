import { useIgnoredFileDrop } from '../../hooks'
import type { PhotoBlockProps } from '../../types'
import { PhotoEditor } from './photo-editor'
import styles from './photo-block.module.css'

export function PhotoBlock({
  list,
  unavailableNote,
  disabledReasonId,
}: PhotoBlockProps) {
  useIgnoredFileDrop()

  if (!list) return <p className={styles.note}>{unavailableNote}</p>

  return <PhotoEditor list={list} disabledReasonId={disabledReasonId} />
}
