import Image from 'next/image'
import { visuallyHidden } from '@/shared/styles'
import type { StoredPictureProps } from '../../../../../types'
import styles from './stored-picture.module.css'

export function StoredPicture({ sizes, alt }: StoredPictureProps) {
  const smallest = sizes.at(0)

  if (!smallest) return <span className={visuallyHidden.hidden}>{alt}</span>

  return (
    <Image
      className={styles.picture}
      src={smallest.url}
      alt={alt}
      fill
      unoptimized
    />
  )
}
