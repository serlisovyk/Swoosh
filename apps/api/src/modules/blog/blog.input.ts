import {
  ArgsType,
  Field,
  InputType,
  PartialType,
  PickType,
} from '@nestjs/graphql'
import { Transform } from 'class-transformer'
import {
  IsNotEmpty,
  IsOptional,
  Matches,
  MaxDate,
  MaxLength,
  MinDate,
} from 'class-validator'
import {
  ARTICLE_SUMMARY_MAX_LENGTH,
  ARTICLE_TEXT_MAX_LENGTH,
  ARTICLE_TITLE_MAX_LENGTH,
  SLUG_MAX_LENGTH,
  SLUG_PATTERN,
} from '@swoosh/shared'
import { PaginationInput } from '@/common/pagination'
import { trimText } from '@/shared/utils'
import {
  NOT_BLANK_PATTERN,
  PUBLICATION_DATE_MAX,
  PUBLICATION_DATE_MIN,
} from './blog.constants'

@InputType()
export class ArticleInput {
  @Field()
  @Transform(({ value }) => trimText(value))
  @IsNotEmpty()
  @MaxLength(ARTICLE_TITLE_MAX_LENGTH)
  title!: string

  @Field()
  @IsNotEmpty()
  @Matches(SLUG_PATTERN)
  @MaxLength(SLUG_MAX_LENGTH)
  slug!: string

  @Field()
  @Transform(({ value }) => trimText(value))
  @IsNotEmpty()
  @MaxLength(ARTICLE_SUMMARY_MAX_LENGTH)
  summary!: string

  @Field()
  @IsNotEmpty()
  @Matches(NOT_BLANK_PATTERN)
  @MaxLength(ARTICLE_TEXT_MAX_LENGTH)
  text!: string
}

@InputType()
export class UpdateArticleInput extends PartialType(ArticleInput, {
  skipNullProperties: false,
}) {}

@InputType()
export class PublishArticleInput {
  @Field(() => Date, { nullable: true })
  @IsOptional()
  @MinDate(PUBLICATION_DATE_MIN)
  @MaxDate(PUBLICATION_DATE_MAX)
  publishedAt?: Date | null
}

@InputType()
export class ArticlesInput extends PaginationInput {}

@ArgsType()
export class ArticleSlugArgs extends PickType(
  ArticleInput,
  ['slug'] as const,
  ArgsType,
) {}
