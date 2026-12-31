import type { PreviewPictureProps } from '../../../types'
import styles from './preview-picture.module.css'

export function PreviewPicture({ source }: PreviewPictureProps) {
  const { url, note, alt } = source

  if (!url) return <span className={styles.note}>{note}</span>

  return <img src={url} alt={alt} className={styles.picture} />
}
