import Image from 'next/image'
import { SCENE_PICTURE_SIZE } from '../../../constants'
import type { ScenePictureProps } from '../../../types'
import styles from '../color-scene.module.css'

export function ScenePicture({ color, picture, isFirst }: ScenePictureProps) {
  return (
    <Image
      {...SCENE_PICTURE_SIZE}
      className={styles.picture}
      src={picture}
      alt=""
      aria-hidden
      data-color={color}
      sizes="(width >= 1280px) 760px, (width >= 768px) 62vw, (width >= 460px) 430px, 100vw"
      loading={isFirst ? 'eager' : 'lazy'}
      fetchPriority={isFirst ? 'high' : 'low'}
    />
  )
}
