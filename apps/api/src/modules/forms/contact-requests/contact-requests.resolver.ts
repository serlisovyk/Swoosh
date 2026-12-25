import { Args, Mutation, Query, Resolver } from '@nestjs/graphql'
import { Throttle } from '@nestjs/throttler'
import { Public } from '@/common/access'
import { Captcha } from '@/common/captcha'
import { IdArg } from '@/common/graphql'
import type { Page } from '@/common/pagination'
import { FIVE_PER_FIVE_MINUTES_LIMIT } from '@/common/throttler'
import { Roles, USER_ROLE } from '@/modules/identity/users'
import { ContactRequestsService } from './contact-requests.service'
import {
  ContactRequestInput,
  ContactRequestsInput,
} from './contact-requests.input'
import { ContactRequest, ContactRequestsPage } from './contact-requests.models'

@Resolver()
export class ContactRequestsResolver {
  constructor(
    private readonly contactRequestsService: ContactRequestsService,
  ) {}

  @Public()
  @Captcha()
  @Throttle({ default: FIVE_PER_FIVE_MINUTES_LIMIT })
  @Mutation(() => Boolean, {
    description:
      'Saves a message of the contact form and sends it to the manager by email; for anyone, with a captcha',
  })
  async createContactRequest(
    @Args('input', { description: 'The message and the sender' })
    input: ContactRequestInput,
  ): Promise<boolean> {
    await this.contactRequestsService.create(input)

    return true
  }

  @Roles(USER_ROLE.MANAGER, USER_ROLE.ADMIN)
  @Query(() => ContactRequestsPage, {
    description:
      'The messages of the contact form, the newest first; for managers and administrators',
  })
  contactRequests(
    @Args('input', { description: 'Which page' }) input: ContactRequestsInput,
  ): Promise<Page<ContactRequest>> {
    return this.contactRequestsService.findPage(input)
  }

  @Roles(USER_ROLE.MANAGER, USER_ROLE.ADMIN)
  @Mutation(() => Boolean, {
    description:
      'Deletes a message of the contact form; for managers and administrators',
  })
  async deleteContactRequest(@IdArg() id: string): Promise<boolean> {
    await this.contactRequestsService.delete(id)

    return true
  }
}
