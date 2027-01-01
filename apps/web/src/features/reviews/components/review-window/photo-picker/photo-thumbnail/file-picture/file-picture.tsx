'use client'

import type { FilePictureProps } from '../../../../../types'
import styles from './file-picture.module.css'

export function FilePicture({ file, alt }: FilePictureProps) {
  function handleMount(image: HTMLImageElement | null) {
    if (!image) return

    const url = URL.createObjectURL(file)

    image.src = url

    return () => URL.revokeObjectURL(url)
  }

  return (
    <picture>
      <img ref={handleMount} className={styles.picture} alt={alt} />
    </picture>
  )
}
