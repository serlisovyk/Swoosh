import { Args, Query, Resolver } from '@nestjs/graphql'
import { CurrentUser } from '@/common/access'
import { Roles, USER_ROLE, type User } from '@/modules/identity/users'
import { SearchService } from './search.service'
import { SearchArgs } from './search.input'
import { AdminSearch } from './search.models'

@Resolver()
export class SearchResolver {
  constructor(private readonly searchService: SearchService) {}

  @Roles(USER_ROLE.MANAGER, USER_ROLE.ADMIN)
  @Query(() => AdminSearch, {
    description:
      'One text looked for in orders, requests, messages and products; for the manager and the administrator',
  })
  adminSearch(
    @CurrentUser() { role }: User,
    @Args() { text }: SearchArgs,
  ): Promise<AdminSearch> {
    return this.searchService.findForStaff(text, role)
  }
}
