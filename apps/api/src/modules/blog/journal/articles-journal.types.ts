import type { ArticlePhotoRow, ArticleRow } from '../blog.types'

export interface ArticleSnapshot {
  row: ArticleRow
  photos: ArticlePhotoRow[]
}
