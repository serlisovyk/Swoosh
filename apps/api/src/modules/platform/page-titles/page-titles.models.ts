import { Field, ObjectType } from '@nestjs/graphql'
import { SITE_PAGE, type SitePage } from '@swoosh/shared'

@ObjectType()
export class PageTitle {
  @Field(() => SITE_PAGE, { description: 'The page the texts are for' })
  page!: SitePage

  @Field({
    description:
      'The title without the name of the shop; empty means the text of the site',
  })
  title!: string

  @Field({
    description: 'The description; empty means the text of the site',
  })
  description!: string
}
