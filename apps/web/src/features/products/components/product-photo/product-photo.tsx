'use client'

import Image from 'next/image'
import { pickPhotoUrl } from '../../utils'
import type { ProductPhotoProps } from '../../types'
import styles from './product-photo.module.css'

export function ProductPhoto({ photos, isEager = false }: ProductPhotoProps) {
  const photo = photos.find(({ sizes }) => sizes.length > 0)

  const largest = photo?.sizes.at(-1)
  const loading = isEager ? 'eager' : 'lazy'

  if (!photo || !largest) {
    return <span className={styles.frame}>No photo</span>
  }

  return (
    <span className={styles.frame}>
      <Image
        className={styles.image}
        src={largest.url}
        alt={photo.alt}
        fill
        loading={loading}
        sizes="(width >= 1200px) 440px, (width >= 768px) 33vw, 50vw"
        loader={({ width }) => pickPhotoUrl(photo.sizes, width) ?? largest.url}
      />
    </span>
  )
}
