'use client'

import { useState } from 'react'
import { ProductPhoto } from '@/features/products'
import { PAGE_PHOTO_SIZES } from '../../constants'
import type { ProductGalleryProps } from '../../types'
import styles from './product-gallery.module.css'

export function ProductGallery({ photos }: ProductGalleryProps) {
  const [chosenId, setChosenId] = useState<string>()

  const chosen = photos.find(({ fileId }) => fileId === chosenId) ?? photos[0]

  const large = chosen ? [chosen] : []

  return (
    <div className={styles.gallery}>
      <div className={styles.large}>
        <ProductPhoto photos={large} sizes={PAGE_PHOTO_SIZES.LARGE} isEager />
      </div>
      {photos.length > 1 && (
        <ul className={styles.list} aria-label="Photos">
          {photos.map((photo) => (
            <li key={photo.fileId} className={styles.item}>
              <button
                type="button"
                className={styles.small}
                aria-pressed={photo === chosen}
                onClick={() => setChosenId(photo.fileId)}
              >
                <ProductPhoto photos={[photo]} sizes={PAGE_PHOTO_SIZES.SMALL} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
