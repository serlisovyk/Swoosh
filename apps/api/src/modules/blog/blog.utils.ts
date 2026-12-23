import type {
  Article,
  ArticlePreview,
  ArticlePreviewRow,
  ArticleRow,
  PhotoOfArticle,
} from './blog.types'

export function toArticlePreviews(
  rows: ArticlePreviewRow[],
  covers: PhotoOfArticle[],
): ArticlePreview[] {
  const coversByArticle = new Map(
    covers.map((cover) => [cover.articleId, cover]),
  )

  return rows.map((row) => ({
    ...row,
    cover: coversByArticle.get(row.id) ?? null,
  }))
}

export function toArticle(row: ArticleRow, photos: PhotoOfArticle[]): Article {
  const cover = photos.find(({ isCover }) => isCover) ?? null
  const photosOfText = photos.filter(({ isCover }) => !isCover)

  return { ...row, cover, photos: photosOfText }
}
