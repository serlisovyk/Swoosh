import { Args, Mutation, Query, Resolver } from '@nestjs/graphql'
import { Throttle } from '@nestjs/throttler'
import { CurrentUser, Public } from '@/common/access'
import { IdArg } from '@/common/graphql'
import { FIVE_PER_FIVE_MINUTES_LIMIT } from '@/common/throttler'
import {
  GUEST_REQUESTS_LIMIT,
  GuestRequestsInput,
  GuestRequestsPage,
  RequestNoteInput,
  RequestStatusInput,
} from '@/modules/forms/requests'
import { Roles, User, USER_ROLE } from '@/modules/identity/users'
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
  @Throttle({ default: FIVE_PER_FIVE_MINUTES_LIMIT })
  @Mutation(() => Boolean, {
    description:
      'Saves a message of the contact form and sends it to the manager by email; open to anyone',
  })
  async createContactRequest(
    @Args('input', { description: 'The message and the sender' })
    input: ContactRequestInput,
  ): Promise<boolean> {
    await this.contactRequestsService.create(input)

    return true
  }

  @Public()
  @Throttle({ default: GUEST_REQUESTS_LIMIT })
  @Query(() => GuestRequestsPage, {
    description:
      'The messages of the contact form without the data of their senders, the newest first; open to anyone',
  })
  guestContactRequests(
    @Args('input', { description: 'The status and the page' })
    input: GuestRequestsInput,
  ): Promise<GuestRequestsPage> {
    return this.contactRequestsService.findPageForGuest(input)
  }

  @Roles(USER_ROLE.MANAGER, USER_ROLE.ADMIN)
  @Query(() => ContactRequestsPage, {
    description:
      'The messages of the contact form, the newest first; for managers and administrators',
  })
  contactRequests(
    @Args('input', { description: 'The page to read and what to look for' })
    input: ContactRequestsInput,
  ): Promise<ContactRequestsPage> {
    return this.contactRequestsService.findPage(input)
  }

  @Roles(USER_ROLE.MANAGER, USER_ROLE.ADMIN)
  @Query(() => ContactRequest, {
    description:
      'One message of the contact form; for managers and administrators',
  })
  contactRequest(@IdArg() id: string): Promise<ContactRequest> {
    return this.contactRequestsService.findById(id)
  }

  @Roles(USER_ROLE.MANAGER, USER_ROLE.ADMIN)
  @Mutation(() => ContactRequest, {
    description:
      'Sets the status of a message; for managers and administrators',
  })
  changeContactRequestStatus(
    @CurrentUser() user: User,
    @IdArg() id: string,
    @Args('input', { description: 'The new status' }) input: RequestStatusInput,
  ): Promise<ContactRequest> {
    return this.contactRequestsService.changeStatus(id, input, user)
  }

  @Roles(USER_ROLE.MANAGER, USER_ROLE.ADMIN)
  @Mutation(() => ContactRequest, {
    description:
      'Saves, changes or removes the note of the staff on a message of the contact form; for managers and administrators',
  })
  changeContactRequestNote(
    @CurrentUser() user: User,
    @IdArg() id: string,
    @Args('input', { description: 'The note and the version that was read' })
    input: RequestNoteInput,
  ): Promise<ContactRequest> {
    return this.contactRequestsService.changeNote(id, input, user)
  }

  @Roles(USER_ROLE.MANAGER, USER_ROLE.ADMIN)
  @Mutation(() => Boolean, {
    description:
      'Deletes a message of the contact form; for managers and administrators',
  })
  async deleteContactRequest(
    @CurrentUser() user: User,
    @IdArg() id: string,
  ): Promise<boolean> {
    await this.contactRequestsService.delete(id, user)

    return true
  }
}
