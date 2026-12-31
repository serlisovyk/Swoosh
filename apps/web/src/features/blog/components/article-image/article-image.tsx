'use client'

import Image from 'next/image'
import { pickPhotoUrl } from '@/features/products'
import type { ArticleImageProps } from '../../types'
import styles from './article-image.module.css'

export function ArticleImage({
  photo,
  largestUrl,
  sizes,
  isEager = false,
}: ArticleImageProps) {
  const loading = isEager ? 'eager' : 'lazy'

  return (
    <Image
      className={styles.image}
      src={largestUrl}
      alt={photo.alt}
      fill
      loading={loading}
      sizes={sizes}
      loader={({ width }) => pickPhotoUrl(photo.sizes, width) ?? largestUrl}
    />
  )
}
