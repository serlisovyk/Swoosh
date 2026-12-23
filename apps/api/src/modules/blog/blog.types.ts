import { Field, ID, ObjectType } from '@nestjs/graphql'
import { createPageType } from '@/common/pagination'
import type { articles } from './blog.tables'

export type NewArticleRow = typeof articles.$inferInsert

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

  @Field(() => Date, { nullable: true })
  publishedAt!: Date | null
}

@ObjectType()
export class Article extends ArticlePreview {
  @Field()
  text!: string
}

@ObjectType()
export class ArticlesPage extends createPageType(ArticlePreview) {}
