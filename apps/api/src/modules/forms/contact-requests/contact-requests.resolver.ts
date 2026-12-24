import { Args, Mutation, Query, Resolver } from '@nestjs/graphql'
import { Throttle } from '@nestjs/throttler'
import { Public } from '@/common/access'
import { Captcha } from '@/common/captcha'
import { IdArg } from '@/common/graphql'
import type { Page } from '@/common/pagination'
import { Roles, USER_ROLE } from '@/modules/identity/users'
import { ContactRequestsService } from './contact-requests.service'
import {
  ContactRequestInput,
  ContactRequestsInput,
} from './contact-requests.input'
import { CREATE_CONTACT_REQUEST_LIMIT } from './contact-requests.constants'
import { ContactRequest, ContactRequestsPage } from './contact-requests.types'

@Resolver()
export class ContactRequestsResolver {
  constructor(
    private readonly contactRequestsService: ContactRequestsService,
  ) {}

  @Public()
  @Captcha()
  @Throttle({ default: CREATE_CONTACT_REQUEST_LIMIT })
  @Mutation(() => Boolean)
  async createContactRequest(
    @Args('input') input: ContactRequestInput,
  ): Promise<boolean> {
    await this.contactRequestsService.create(input)

    return true
  }

  @Roles(USER_ROLE.MANAGER, USER_ROLE.ADMIN)
  @Query(() => ContactRequestsPage)
  contactRequests(
    @Args('input') input: ContactRequestsInput,
  ): Promise<Page<ContactRequest>> {
    return this.contactRequestsService.findPage(input)
  }

  @Roles(USER_ROLE.MANAGER, USER_ROLE.ADMIN)
  @Mutation(() => Boolean)
  async deleteContactRequest(@IdArg() id: string): Promise<boolean> {
    await this.contactRequestsService.delete(id)

    return true
  }
}
