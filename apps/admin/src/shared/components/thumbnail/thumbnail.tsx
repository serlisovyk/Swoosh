import type { ThumbnailProps } from '../../types'
import styles from './thumbnail.module.css'

export function Thumbnail({ url, className }: ThumbnailProps) {
  const classNames = [styles.photo, className].join(' ')

  if (!url) return <span className={classNames} aria-hidden="true" />

  return (
    <img
      src={url}
      alt=""
      aria-hidden="true"
      loading="lazy"
      className={classNames}
    />
  )
}
