import { Args, Query, Resolver } from '@nestjs/graphql'
import { Throttle } from '@nestjs/throttler'
import { CurrentUser, Public } from '@/common/access'
import { Roles, USER_ROLE, type User } from '@/modules/identity/users'
import { SearchService } from './search.service'
import { SearchArgs } from './search.input'
import { AdminSearch, GuestSearch } from './search.models'
import { GUEST_SEARCH_LIMIT } from './search.constants'

@Resolver()
export class SearchResolver {
  constructor(private readonly searchService: SearchService) {}

  @Public()
  @Throttle({ default: GUEST_SEARCH_LIMIT })
  @Query(() => GuestSearch, {
    description:
      'One text looked for in orders, by the whole number only, and products; no data of buyers; open to anyone',
  })
  guestSearch(@Args() { text }: SearchArgs): Promise<GuestSearch> {
    return this.searchService.findForGuest(text)
  }

  @Roles(USER_ROLE.MANAGER, USER_ROLE.ADMIN)
  @Query(() => AdminSearch, {
    description:
      'One text looked for in orders, requests, messages, products and buyers; for the manager and the administrator',
  })
  adminSearch(
    @CurrentUser() { role }: User,
    @Args() { text }: SearchArgs,
  ): Promise<AdminSearch> {
    return this.searchService.findForStaff(text, role)
  }
}
