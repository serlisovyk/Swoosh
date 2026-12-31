import { usePhotos } from '@/shared/photos'
import { ARTICLE_COVER_SUBJECT } from '../constants'
import type { ArticleDetails } from '../types'

export function useArticleCover(
  base?: ArticleDetails,
  article?: ArticleDetails,
) {
  const saved = base?.cover ? [base.cover] : []
  const latest = article?.cover ? [article.cover] : []

  const cover = usePhotos(saved, latest, ARTICLE_COVER_SUBJECT)

  const [chosen] = cover.photos

  function toCoverChange() {
    const { photos } = cover.toChanges()

    if (!photos) return {}

    return { cover: photos[0] ?? null }
  }

  return { ...cover, fileId: chosen?.fileId, toCoverChange }
}
