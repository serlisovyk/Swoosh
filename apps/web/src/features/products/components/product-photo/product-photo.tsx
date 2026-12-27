'use client'

import Image from 'next/image'
import { pickPhotoUrl } from '../../utils'
import { CARD_PHOTO_SIZES } from '../../constants'
import type { ProductPhotoProps } from '../../types'
import styles from './product-photo.module.css'

export function ProductPhoto({
  photos,
  sizes = CARD_PHOTO_SIZES,
  isEager = false,
}: ProductPhotoProps) {
  const photo = photos.find((shown) => shown.sizes.length > 0)

  const largest = photo?.sizes.at(-1)
  const loading = isEager ? 'eager' : 'lazy'
  const fetchPriority = isEager ? 'high' : 'auto'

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
        fetchPriority={fetchPriority}
        sizes={sizes}
        loader={({ width }) => pickPhotoUrl(photo.sizes, width) ?? largest.url}
      />
    </span>
  )
}
