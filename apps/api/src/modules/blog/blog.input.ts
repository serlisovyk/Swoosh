import {
  ArgsType,
  Field,
  Int,
  InputType,
  PartialType,
  PickType,
} from '@nestjs/graphql'
import { Type } from 'class-transformer'
import {
  ArrayMaxSize,
  ArrayUnique,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  Matches,
  MaxDate,
  MaxLength,
  Min,
  MinDate,
  ValidateIf,
  ValidateNested,
} from 'class-validator'
import {
  ARTICLE_PHOTOS_MAX,
  ARTICLE_SUMMARY_MAX_LENGTH,
  ARTICLE_TEXT_MAX_LENGTH,
  ARTICLE_TITLE_MAX_LENGTH,
  SLUG_MAX_LENGTH,
  SLUG_PATTERN,
} from '@swoosh/shared'
import { PaginationInput } from '@/common/pagination'
import { TextField } from '@/common/validation'
import { PhotoInput } from '@/modules/platform/photos'
import { DATE_MAX, DATE_MIN } from '@/shared/constants'
import { ARTICLE_TOPIC, type ArticleTopic } from './blog.enums'
import { NOT_BLANK_PATTERN } from './blog.constants'

@InputType()
export class ArticleInput {
  @TextField(ARTICLE_TITLE_MAX_LENGTH, {
    description: 'The title of the article',
  })
  title!: string

  @Field({
    description:
      'The part of the address that names the article, unique: small Latin letters, digits and single hyphens',
  })
  @IsNotEmpty()
  @Matches(SLUG_PATTERN)
  @MaxLength(SLUG_MAX_LENGTH)
  slug!: string

  @TextField(ARTICLE_SUMMARY_MAX_LENGTH, {
    description: 'A short text about the article, for the lists',
  })
  summary!: string

  @Field(() => ARTICLE_TOPIC, { description: 'The topic of the article' })
  @IsNotEmpty()
  @IsEnum(ARTICLE_TOPIC)
  topic!: ArticleTopic

  @Field({
    description:
      'Markdown, kept as written; a picture names a photo by its fileId: ![description](fileId)',
  })
  @IsNotEmpty()
  @Matches(NOT_BLANK_PATTERN)
  @MaxLength(ARTICLE_TEXT_MAX_LENGTH)
  text!: string

  @Field(() => PhotoInput, {
    nullable: true,
    description: 'The main picture; null removes it, left out keeps it',
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => PhotoInput)
  cover?: PhotoInput | null

  @Field(() => [PhotoInput], {
    nullable: true,
    description:
      'Every picture of the text, in order; [] removes all, left out keeps them',
  })
  @ValidateIf((_, value) => value !== undefined)
  @ArrayMaxSize(ARTICLE_PHOTOS_MAX)
  @ArrayUnique(({ fileId }: PhotoInput) => fileId)
  @ValidateNested({ each: true })
  @Type(() => PhotoInput)
  photos?: PhotoInput[]

  @Field(() => Boolean, {
    nullable: true,
    description:
      'true publishes the article with this save, a published one keeps its date; false, null or left out keeps the publication',
  })
  @IsOptional()
  @IsBoolean()
  publish?: boolean | null
}

@InputType({ isAbstract: true })
class ArticleChangesInput extends ArticleInput {
  @Field(() => Int, {
    description:
      'The version of the article that was read; an article changed since is not replaced',
  })
  @IsInt()
  @Min(1)
  version!: number
}

@InputType()
export class UpdateArticleInput extends PartialType(ArticleChangesInput, {
  skipNullProperties: false,
}) {}

@InputType()
export class PublishArticleInput {
  @Field(() => Date, {
    nullable: true,
    description:
      'When to publish, a later moment schedules it; null or left out publishes now and keeps the date of a published article',
  })
  @IsOptional()
  @MinDate(DATE_MIN)
  @MaxDate(DATE_MAX)
  publishedAt?: Date | null
}

@InputType()
export class ArticlesInput extends PaginationInput {
  @Field(() => ARTICLE_TOPIC, {
    nullable: true,
    description: 'Only articles of this topic; null or left out gives all',
  })
  @IsOptional()
  @IsEnum(ARTICLE_TOPIC)
  topic?: ArticleTopic | null
}

@ArgsType()
export class ArticleSlugArgs extends PickType(
  ArticleInput,
  ['slug'] as const,
  ArgsType,
) {}
