import { Args, Query, Resolver } from '@nestjs/graphql'
import { CurrentUser } from '@/common/access'
import type { Page } from '@/common/pagination'
import { Roles, USER_ROLE, type User } from '@/modules/identity/users'
import { JournalService } from './journal.service'
import { JournalInput } from './journal.input'
import { JournalAuthor, JournalEntry, JournalPage } from './journal.models'

@Resolver()
export class JournalResolver {
  constructor(private readonly journalService: JournalService) {}

  @Roles(USER_ROLE.MANAGER, USER_ROLE.ADMIN)
  @Query(() => [JournalAuthor], {
    description:
      'Who has an entry in the journal, by name; for managers, who get the people of orders, requests and reviews only, and administrators',
  })
  journalAuthors(@CurrentUser() user: User): Promise<JournalAuthor[]> {
    return this.journalService.findAuthors(user)
  }

  @Roles(USER_ROLE.MANAGER, USER_ROLE.ADMIN)
  @Query(() => JournalPage, {
    description:
      'What the staff and the shop changed, the newest first; for managers, who see orders, requests and reviews only, and administrators',
  })
  journal(
    @CurrentUser() user: User,
    @Args('input', { description: 'The page to read and what to look for' })
    input: JournalInput,
  ): Promise<Page<JournalEntry>> {
    return this.journalService.findPage(input, user)
  }
}
