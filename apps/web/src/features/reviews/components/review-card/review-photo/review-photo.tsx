'use client'

import Image, { type ImageLoaderProps } from 'next/image'
import { Dialog } from '@swoosh/ui'
import { pickPhotoUrl } from '@/features/products'
import { useOpen } from '@/shared/hooks'
import { REVIEW_PHOTO_SIZES } from '../../../constants'
import type { ReviewPhotoProps } from '../../../types'
import styles from './review-photo.module.css'

export function ReviewPhoto({ photo, alt }: ReviewPhotoProps) {
  const { sizes } = photo

  const { isOpen, open, close } = useOpen()

  const largest = sizes.at(-1)

  if (!largest) return

  const { url } = largest

  function loadCopy({ width }: ImageLoaderProps) {
    return pickPhotoUrl(sizes, width) ?? url
  }

  return (
    <>
      <button type="button" className={styles.thumbnail} onClick={open}>
        <Image
          className={styles.cover}
          src={url}
          alt={alt}
          fill
          sizes={REVIEW_PHOTO_SIZES.SMALL}
          loader={loadCopy}
        />
      </button>
      <Dialog title="Review photo" isWide isOpen={isOpen} onClose={close}>
        {isOpen && (
          <div className={styles.large}>
            <Image
              className={styles.whole}
              src={url}
              alt={alt}
              fill
              sizes={REVIEW_PHOTO_SIZES.LARGE}
              loader={loadCopy}
            />
          </div>
        )}
      </Dialog>
    </>
  )
}
