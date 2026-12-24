import {
  ArgsType,
  Field,
  InputType,
  PartialType,
  PickType,
} from '@nestjs/graphql'
import { Transform, Type } from 'class-transformer'
import {
  ArrayMaxSize,
  ArrayUnique,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  Matches,
  MaxDate,
  MaxLength,
  MinDate,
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
import { PhotoInput } from '@/modules/platform/photos'
import { DATE_MAX, DATE_MIN } from '@/shared/constants'
import { trimText } from '@/shared/utils'
import { ARTICLE_TOPIC, NOT_BLANK_PATTERN } from './blog.constants'
import type { ArticleTopic } from './blog.types'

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

  @Field(() => ARTICLE_TOPIC)
  @IsNotEmpty()
  @IsEnum(ARTICLE_TOPIC)
  topic!: ArticleTopic

  @Field()
  @IsNotEmpty()
  @Matches(NOT_BLANK_PATTERN)
  @MaxLength(ARTICLE_TEXT_MAX_LENGTH)
  text!: string
}

@InputType({ isAbstract: true })
class ArticleChangesInput extends ArticleInput {
  @Field(() => PhotoInput, { nullable: true })
  @IsOptional()
  @ValidateNested()
  @Type(() => PhotoInput)
  cover?: PhotoInput | null

  @Field(() => [PhotoInput])
  @ArrayMaxSize(ARTICLE_PHOTOS_MAX)
  @ArrayUnique(({ fileId }: PhotoInput) => fileId)
  @ValidateNested({ each: true })
  @Type(() => PhotoInput)
  photos!: PhotoInput[]
}

@InputType()
export class UpdateArticleInput extends PartialType(ArticleChangesInput, {
  skipNullProperties: false,
}) {}

export type ArticlePhotosInput = Pick<UpdateArticleInput, 'cover' | 'photos'>

@InputType()
export class PublishArticleInput {
  @Field(() => Date, { nullable: true })
  @IsOptional()
  @MinDate(DATE_MIN)
  @MaxDate(DATE_MAX)
  publishedAt?: Date | null
}

@InputType()
export class ArticlesInput extends PaginationInput {
  @Field(() => ARTICLE_TOPIC, { nullable: true })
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
