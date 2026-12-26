import { ARTICLE_PHOTO_SIZES } from '../../../constants'
import type { ArticlePictureProps } from '../../../types'
import { ArticlePhoto } from '../../article-photo'
import styles from './article-picture.module.css'

export function ArticlePicture({ photos, address }: ArticlePictureProps) {
  const photo = photos.find(({ fileId }) => fileId === address)

  return (
    <ArticlePhoto
      photo={photo}
      sizes={ARTICLE_PHOTO_SIZES.ARTICLE}
      className={styles.picture}
    />
  )
}
