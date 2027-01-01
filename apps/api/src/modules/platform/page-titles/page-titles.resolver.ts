import { Args, Mutation, Query, Resolver } from '@nestjs/graphql'
import { CurrentUser, Public } from '@/common/access'
import { Roles, USER_ROLE, type User } from '@/modules/identity/users'
import { PageTitlesService } from './page-titles.service'
import { PageTitleInput } from './page-titles.input'
import { PageTitle } from './page-titles.models'
import './page-titles.enums'

@Resolver()
export class PageTitlesResolver {
  constructor(private readonly pageTitlesService: PageTitlesService) {}

  @Public()
  @Query(() => [PageTitle], {
    description:
      'The titles and the descriptions of the eight pages of the site, in their order; open to anyone',
  })
  pageTitles(): Promise<PageTitle[]> {
    return this.pageTitlesService.findPageTitles()
  }

  @Roles(USER_ROLE.ADMIN)
  @Mutation(() => PageTitle, {
    description:
      'Replaces the title and the description of one page; an empty text clears it; for the administrator',
  })
  updatePageTitle(
    @Args('input', { description: 'The page and its new texts' })
    input: PageTitleInput,
    @CurrentUser() user: User,
  ): Promise<PageTitle> {
    return this.pageTitlesService.updatePageTitle(input, user)
  }
}
