import { Field, ID, Int, ObjectType, registerEnumType } from '@nestjs/graphql'
import { PageModel } from '@/common/pagination'
import { Photo } from '@/modules/platform/photos'
import type {
  ARTICLE_PREVIEW_COLUMNS,
  articlePhotos,
  articles,
} from './blog.tables'
import { ARTICLE_TOPIC } from './blog.constants'

registerEnumType(ARTICLE_TOPIC, { name: 'ArticleTopic' })

export type ArticleTopic = (typeof ARTICLE_TOPIC)[keyof typeof ARTICLE_TOPIC]

export type NewArticleRow = typeof articles.$inferInsert

export type ArticleRow = typeof articles.$inferSelect

export type ArticlePreviewRow = Pick<
  ArticleRow,
  keyof typeof ARTICLE_PREVIEW_COLUMNS
>

export type NewArticlePhotoRow = typeof articlePhotos.$inferInsert

export type ArticlePhotoRow = typeof articlePhotos.$inferSelect

@ObjectType()
export class ArticlePhoto extends Photo {}

export interface PhotoOfArticle extends ArticlePhoto {
  articleId: string
  isCover: boolean
}

@ObjectType()
export class ArticleTopicCount {
  @Field(() => ARTICLE_TOPIC)
  topic!: ArticleTopic

  @Field(() => Int)
  count!: number
}

@ObjectType()
export class ArticlePreview {
  @Field(() => ID)
  id!: string

  @Field()
  title!: string

  @Field()
  slug!: string

  @Field()
  summary!: string

  @Field(() => ARTICLE_TOPIC)
  topic!: ArticleTopic

  @Field(() => Date, { nullable: true })
  publishedAt!: Date | null

  @Field(() => ArticlePhoto, { nullable: true })
  cover!: ArticlePhoto | null
}

@ObjectType()
export class Article extends ArticlePreview {
  @Field()
  text!: string

  @Field(() => [ArticlePhoto])
  photos!: ArticlePhoto[]
}

@ObjectType()
export class ArticlesPage extends PageModel {
  @Field(() => [ArticlePreview])
  items!: ArticlePreview[]
}
