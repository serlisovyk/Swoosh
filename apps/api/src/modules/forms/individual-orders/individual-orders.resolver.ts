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
import { IndividualOrdersService } from './individual-orders.service'
import {
  IndividualOrderInput,
  IndividualOrdersInput,
} from './individual-orders.input'
import {
  IndividualOrder,
  IndividualOrdersPage,
} from './individual-orders.models'

@Resolver()
export class IndividualOrdersResolver {
  constructor(
    private readonly individualOrdersService: IndividualOrdersService,
  ) {}

  @Public()
  @Throttle({ default: FIVE_PER_FIVE_MINUTES_LIMIT })
  @Mutation(() => Boolean, {
    description:
      'Saves a request for an individual order and sends it to the manager by email; open to anyone',
  })
  async createIndividualOrder(
    @Args('input', { description: 'The request and the sender' })
    input: IndividualOrderInput,
  ): Promise<boolean> {
    await this.individualOrdersService.create(input)

    return true
  }

  @Public()
  @Throttle({ default: GUEST_REQUESTS_LIMIT })
  @Query(() => GuestRequestsPage, {
    description:
      'The requests for individual orders without the data of their senders, the newest first; open to anyone',
  })
  guestIndividualOrders(
    @Args('input', { description: 'The status and the page' })
    input: GuestRequestsInput,
  ): Promise<GuestRequestsPage> {
    return this.individualOrdersService.findPageForGuest(input)
  }

  @Roles(USER_ROLE.MANAGER, USER_ROLE.ADMIN)
  @Query(() => IndividualOrdersPage, {
    description:
      'The requests for individual orders, the newest first; for managers and administrators',
  })
  individualOrders(
    @Args('input', { description: 'The page to read and what to look for' })
    input: IndividualOrdersInput,
  ): Promise<IndividualOrdersPage> {
    return this.individualOrdersService.findPage(input)
  }

  @Roles(USER_ROLE.MANAGER, USER_ROLE.ADMIN)
  @Query(() => IndividualOrder, {
    description:
      'One request for an individual order; for managers and administrators',
  })
  individualOrder(@IdArg() id: string): Promise<IndividualOrder> {
    return this.individualOrdersService.findById(id)
  }

  @Roles(USER_ROLE.MANAGER, USER_ROLE.ADMIN)
  @Mutation(() => IndividualOrder, {
    description:
      'Sets the status of a request; for managers and administrators',
  })
  changeIndividualOrderStatus(
    @CurrentUser() user: User,
    @IdArg() id: string,
    @Args('input', { description: 'The new status' })
    input: RequestStatusInput,
  ): Promise<IndividualOrder> {
    return this.individualOrdersService.changeStatus(id, input, user)
  }

  @Roles(USER_ROLE.MANAGER, USER_ROLE.ADMIN)
  @Mutation(() => IndividualOrder, {
    description:
      'Saves, changes or removes the note of the staff on a request for an individual order; for managers and administrators',
  })
  changeIndividualOrderNote(
    @CurrentUser() user: User,
    @IdArg() id: string,
    @Args('input', { description: 'The note and the version that was read' })
    input: RequestNoteInput,
  ): Promise<IndividualOrder> {
    return this.individualOrdersService.changeNote(id, input, user)
  }

  @Roles(USER_ROLE.MANAGER, USER_ROLE.ADMIN)
  @Mutation(() => Boolean, {
    description: 'Deletes a request; for managers and administrators',
  })
  async deleteIndividualOrder(
    @CurrentUser() user: User,
    @IdArg() id: string,
  ): Promise<boolean> {
    await this.individualOrdersService.delete(id, user)

    return true
  }
}
