import { Field, ID, Int, ObjectType } from '@nestjs/graphql'
import { PageModel } from '@/common/pagination'
import { Photo } from '@/modules/platform/photos'
import { ARTICLE_TOPIC, type ArticleTopic } from './blog.enums'

@ObjectType()
export class ArticlePhoto extends Photo {}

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
