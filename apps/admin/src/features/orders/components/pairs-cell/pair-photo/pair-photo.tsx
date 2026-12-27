import type { PairPhotoProps } from '../../../types'
import styles from '../pairs-cell.module.css'

export function PairPhoto({ item }: PairPhotoProps) {
  const url = item.photo?.sizes[0]?.url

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
