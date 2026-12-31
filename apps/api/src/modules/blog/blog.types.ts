import type {
  ARTICLE_PREVIEW_COLUMNS,
  articlePhotos,
  articles,
} from './blog.tables'
import type { UpdateArticleInput } from './blog.input'
import type { ArticlePhoto } from './blog.models'

export type ToPublicationDate = (saved: Date | null) => Date | null

export type NewArticleRow = typeof articles.$inferInsert

export type ArticleRow = typeof articles.$inferSelect

export type ArticlePreviewRow = Pick<
  ArticleRow,
  keyof typeof ARTICLE_PREVIEW_COLUMNS
>

export type NewArticlePhotoRow = typeof articlePhotos.$inferInsert

export type ArticlePhotoRow = typeof articlePhotos.$inferSelect

export type ArticlePhotosInput = Pick<UpdateArticleInput, 'cover' | 'photos'>

export interface PhotoOfArticle extends ArticlePhoto {
  articleId: string
  isCover: boolean
}
