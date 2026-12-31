import { Field, ID, Int, ObjectType } from '@nestjs/graphql'
import { PageModel } from '@/common/pagination'
import { Photo } from '@/modules/platform/photos'
import { ARTICLE_TOPIC, type ArticleTopic } from './blog.enums'

@ObjectType()
export class ArticlePhoto extends Photo {}

@ObjectType()
export class ArticleTopicCount {
  @Field(() => ARTICLE_TOPIC, { description: 'The topic' })
  topic!: ArticleTopic

  @Field(() => Int, {
    description: 'How many published articles the topic has, 0 included',
  })
  count!: number
}

@ObjectType()
export class ArticlePreview {
  @Field(() => ID, { description: 'The UUID of the article' })
  id!: string

  @Field({ description: 'The title of the article' })
  title!: string

  @Field({
    description:
      'The part of the address that names the article, unique: small Latin letters, digits and single hyphens',
  })
  slug!: string

  @Field({ description: 'A short text about the article, for the lists' })
  summary!: string

  @Field(() => ARTICLE_TOPIC, { description: 'The topic of the article' })
  topic!: ArticleTopic

  @Field(() => Date, {
    nullable: true,
    description:
      'When the article is or was published; null is a draft, a later moment is scheduled',
  })
  publishedAt!: Date | null

  @Field(() => ArticlePhoto, {
    nullable: true,
    description: 'The main picture; null without one',
  })
  cover!: ArticlePhoto | null
}

@ObjectType()
export class Article extends ArticlePreview {
  @Field(() => Int, {
    description:
      'Grows with each saved change; updateArticle takes the version that was read',
  })
  version!: number

  @Field({
    description:
      'Markdown, kept as written; a picture names a photo by its fileId: ![description](fileId)',
  })
  text!: string

  @Field(() => [ArticlePhoto], {
    description: 'The pictures that the text shows, the cover not among them',
  })
  photos!: ArticlePhoto[]
}

@ObjectType()
export class ArticlesPage extends PageModel {
  @Field(() => [ArticlePreview], { description: 'The articles of this page' })
  items!: ArticlePreview[]
}
