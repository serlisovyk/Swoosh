import { Field, InputType } from '@nestjs/graphql'
import { Transform } from 'class-transformer'
import { IsEnum, Matches, MaxLength } from 'class-validator'
import {
  PAGE_DESCRIPTION_MAX_LENGTH,
  PAGE_TITLE_MAX_LENGTH,
  SITE_PAGE,
  type SitePage,
} from '@swoosh/shared'
import { ONE_LINE_PATTERN } from '@/common/validation'
import { trimText } from '@/shared/utils'

@InputType()
export class PageTitleInput {
  @Field(() => SITE_PAGE, { description: 'The page to change' })
  @IsEnum(SITE_PAGE)
  page!: SitePage

  @Field({
    description:
      'The title without the name of the shop, up to 100 characters in one line; empty means the text of the site',
  })
  @Transform(({ value }) => trimText(value))
  @MaxLength(PAGE_TITLE_MAX_LENGTH)
  @Matches(ONE_LINE_PATTERN)
  title!: string

  @Field({
    description:
      'The description, up to 300 characters in one line; empty means the text of the site',
  })
  @Transform(({ value }) => trimText(value))
  @MaxLength(PAGE_DESCRIPTION_MAX_LENGTH)
  @Matches(ONE_LINE_PATTERN)
  description!: string
}
