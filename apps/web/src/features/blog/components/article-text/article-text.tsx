import { MarkdownText } from '@swoosh/ui'
import { ARTICLE_PHOTO_SIZES } from '../../constants'
import type { ArticleTextProps } from '../../types'
import { ArticleImage } from '../article-image'
import { ArticleLink } from './article-link'

export function ArticleText({ text, photos }: ArticleTextProps) {
  function renderPicture(address: string) {
    const photo = photos.find(({ fileId }) => fileId === address)
    const largest = photo?.sizes.at(-1)

    if (!photo || !largest) return

    return (
      <ArticleImage
        photo={photo}
        largestUrl={largest.url}
        sizes={ARTICLE_PHOTO_SIZES.ARTICLE}
      />
    )
  }

  return (
    <MarkdownText
      text={text}
      renderLink={(link) => <ArticleLink {...link} />}
      renderPicture={renderPicture}
    />
  )
}
