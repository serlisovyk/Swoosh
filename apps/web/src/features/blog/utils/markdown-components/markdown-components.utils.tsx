import type { Components } from 'react-markdown'
import { ArticleLink } from '../../components/article-text/article-link'
import { ArticlePicture } from '../../components/article-text/article-picture'
import type { ArticlePhotos } from '../../types'

export function createMarkdownComponents(photos: ArticlePhotos): Components {
  return {
    a: ArticleLink,
    img: ({ src }) => <ArticlePicture photos={photos} address={src} />,
  }
}
