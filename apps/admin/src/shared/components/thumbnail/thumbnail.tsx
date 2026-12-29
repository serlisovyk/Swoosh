import type { ThumbnailProps } from '../../types'
import styles from './thumbnail.module.css'

export function Thumbnail({ url }: ThumbnailProps) {
  if (!url) return <span className={styles.photo} aria-hidden="true" />

  return (
    <img
      src={url}
      alt=""
      aria-hidden="true"
      loading="lazy"
      className={styles.photo}
    />
  )
}
