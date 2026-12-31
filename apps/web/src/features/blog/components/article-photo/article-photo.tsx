import type { ArticlePhotoProps } from '../../types'
import { ArticleImage } from '../article-image'

export function ArticlePhoto({
  photo,
  sizes,
  className,
  isEager,
}: ArticlePhotoProps) {
  const largest = photo?.sizes.at(-1)

  if (!photo || !largest) return

  return (
    <span className={className}>
      <ArticleImage
        photo={photo}
        largestUrl={largest.url}
        sizes={sizes}
        isEager={isEager}
      />
    </span>
  )
}
