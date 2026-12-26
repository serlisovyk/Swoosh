'use client'

import Image from 'next/image'
import { pickPhotoUrl } from '@/features/products'
import type { ArticlePhotoProps } from '../../types'
import styles from './article-photo.module.css'

export function ArticlePhoto({
  photo,
  sizes,
  className,
  isEager = false,
}: ArticlePhotoProps) {
  const largest = photo?.sizes.at(-1)
  const loading = isEager ? 'eager' : 'lazy'

  if (!photo || !largest) return

  return (
    <span className={className}>
      <Image
        className={styles.image}
        src={largest.url}
        alt={photo.alt}
        fill
        loading={loading}
        sizes={sizes}
        loader={({ width }) => pickPhotoUrl(photo.sizes, width) ?? largest.url}
      />
    </span>
  )
}
